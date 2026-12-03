import React, { useState, useEffect, useCallback } from 'react';
import {
  useGameSave,
  SaveData,
  NewGameSlotPayload,
  formatWorldClock,
  isNightWorldMinutes,
} from './hooks/useGameSave';
import {
  GameState,
  TripTimeMode,
  Passenger,
  ShiftResultData,
  MissionGoal,
  BusUpgrades,
  SaveSlotId,
  DrivingControlMode,
} from './types/game';
import {
  BUS_PRESETS,
  TRIP_CONFIGS,
  UPGRADE_CATALOG,
  MISSIONS_CATALOG,
  DEFAULT_JUNCTIONS,
  CONDUCTOR_ROSTER,
  DEFAULT_HOUSE,
  DEFAULT_INVENTORY,
  DEFAULT_MESSAGES,
  DEFAULT_GAS_STATIONS,
  DEFAULT_ROADSIDE_SHOPS,
} from './game/config';
import { soundEngine } from './audio/soundEngine';
import { ThreeDrivingSimulator, ShiftLedgerSummary } from './components/ThreeDrivingSimulator';
import { MissionSelector } from './components/MissionSelector';
import { PhoneModal } from './components/PhoneModal';
import { InventoryModal } from './components/InventoryModal';
import { MainMap } from './components/MainMap';
import { CharacterCreation } from './components/CharacterCreation';
import { SaveSlotMenu } from './components/SaveSlotMenu';
import { AjoApp, KoloSystem } from './components/SavingsSystems';
import { SplashLoadingScreen } from './components/SplashLoadingScreen';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import { PlayerHome2D } from './components/PlayerHome2D';
import { BankBuilding2D, BankingHallMode } from './components/BankBuilding2D';
import {
  Trophy,
  Volume2,
  VolumeX,
  Users,
  ArrowRight,
  RotateCcw,
  Award,
  Check,
  MapPin,
  X,
  Smartphone,
  Package,
  Home,
  Download,
  Wrench,
  Navigation,
  Building2,
  CreditCard,
  Wallet,
  Settings,
  Radio,
  Globe,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

type MainMenuSection = 'SINGLE_PLAYER' | 'MULTIPLAYER' | 'SETTINGS';
type SinglePlayerSubView = 'SHIFT_DISPATCH' | 'MISSIONS' | 'GARAGE';

export default function App() {
  const {
    slots,
    activeSlotId,
    saveData,
    updateSave,
    loadSlot,
    startNewSlot,
    deleteSlot,
    exitToSlotMenu,
    wipeSave,
  } = useGameSave();
  const [pendingNewSlotId, setPendingNewSlotId] = useState<SaveSlotId | null>(null);
  const walletNaira = saveData.walletNaira;
  const bankBalanceNaira = saveData.bankBalanceNaira ?? 0;
  const streetCred = saveData.streetCred;
  const selectedBusId = saveData.selectedBusId;

  const setWalletNaira = (val: number | ((prev: number) => number)) =>
    updateSave({ walletNaira: typeof val === 'function' ? val(walletNaira) : val });
  const setBankBalanceNaira = (val: number | ((prev: number) => number)) =>
    updateSave({ bankBalanceNaira: typeof val === 'function' ? val(bankBalanceNaira) : val });
  const setStreetCred = (val: number | ((prev: number) => number)) =>
    updateSave({ streetCred: typeof val === 'function' ? val(streetCred) : val });

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showPwaModal, setShowPwaModal] = useState<boolean>(false);
  const [selectedTripMode, setSelectedTripMode] = useState<TripTimeMode>('DAY');
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Clean 3-tab menu: SINGLE PLAYER | MULTIPLAYER | SETTINGS
  const [mainMenuTab, setMainMenuTab] = useState<MainMenuSection>('SINGLE_PLAYER');
  const [singlePlayerSubView, setSinglePlayerSubView] = useState<SinglePlayerSubView>('SHIFT_DISPATCH');

  // Multiplayer Lobby States
  const [mpMode, setMpMode] = useState<'EXPRESS_RACE' | 'TURF_WAR' | 'CONVOY_CRUISE'>('EXPRESS_RACE');
  const [selectedLobbyId, setSelectedLobbyId] = useState<string>('lobby-oshodi-1');
  const [mpRoomCode, setMpRoomCode] = useState<string>('EKO-409');
  const [mpChatLog, setMpChatLog] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: 'Tunde_Ikeja', text: 'Oya who dey ready for Oshodi to CMS express run?', time: '11:54' },
    { sender: 'Rasaki_Yellow', text: 'No overtake me for Maryland Underbridge o!', time: '11:55' },
    { sender: 'Sabo_Express', text: 'My Danfo engine don warm. Make we move!', time: '11:56' },
  ]);

  const [selectedMissionId, setSelectedMissionId] = useState<string>(MISSIONS_CATALOG[0].id);
  const [isConductorModalOpen, setIsConductorModalOpen] = useState<boolean>(false);
  const [isPhoneOpen, setIsPhoneOpen] = useState<boolean>(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState<boolean>(false);
  const [isMapOpen, setIsMapOpen] = useState<boolean>(false);
  const [isKoloOpen, setIsKoloOpen] = useState<boolean>(false);
  const [isAjoOpen, setIsAjoOpen] = useState<boolean>(false);
  const [isHome2DOpen, setIsHome2DOpen] = useState<boolean>(false);

  // 2D Banking Hall & POS Stand
  const [isBankModalOpen, setIsBankModalOpen] = useState<boolean>(false);
  const [bankModalMode, setBankModalMode] = useState<BankingHallMode>('POS_KIOSK');

  const [driverNameInput, setDriverNameInput] = useState<string>(saveData.playerName || 'Captain');

  // Active driving feed
  const [actionFeed, setActionFeed] = useState<string[]>([
    '🚌 Parked at Oshodi Motor Park (0/14 seats). Drive out the gate to Mangoro / Cement (150m) to load your first passengers!',
  ]);

  const addFeedMessage = useCallback((msg: string) => {
    setActionFeed((prev) => [msg, ...prev.slice(0, 4)]);
  }, []);

  const openPosOrBank = useCallback((mode: BankingHallMode) => {
    setBankModalMode(mode);
    setIsBankModalOpen(true);
  }, []);

  // Bus starts empty (0/14 seats) at Motor Park Bay — every passenger boards on the route
  const createInitialPassengers = (): Passenger[] => [];

  const [gameState, setGameState] = useState<GameState>(() => {
    const startMinutes = saveData.worldMinutes ?? 480;
    const isNight = isNightWorldMinutes(startMinutes);
    const shift = TRIP_CONFIGS[isNight ? 'NIGHT' : 'DAY'];
    const bus = JSON.parse(JSON.stringify(BUS_PRESETS[saveData.selectedBusId] || BUS_PRESETS.RUSTIC_VAN));
    bus.id = saveData.selectedBusId || 'RUSTIC_VAN';
    bus.durability = saveData.busDurability ?? 100;
    bus.passengers = createInitialPassengers();
    const junctions = JSON.parse(JSON.stringify(DEFAULT_JUNCTIONS));

    return {
      screen: 'MENU',
      activeShift: shift,
      dayNumber: saveData.dayNumber || 1,
      isNightTrip: isNight,
      needsEndOfDayDeposit: Boolean(saveData.needsEndOfDayDeposit),
      shiftTimeRemaining: shift.durationSeconds,
      shiftClockDisplay: formatWorldClock(startMinutes),
      worldMinutes: startMinutes,
      bus: bus,
      conductor: {
        hasConductor: true,
        id: 'rasaki',
        name: 'Rasaki Catch-It',
        nickname: 'Agbero Pro',
        energy: 100,
        callingLocation: false,
        hangingOutDoor: false,
        currentAction: 'IDLE',
        collectedCash: 0,
      },
      walletNaira: saveData.walletNaira,
      bankBalanceNaira: saveData.bankBalanceNaira ?? 0,
      streetCred: saveData.streetCred,
      boostCanisters: saveData.boostCanisters ?? 2,
      needs: saveData.needs || {
        hunger: 100,
        energy: 100,
        fun: 100,
        social: 100,
        hygiene: 100,
        bladder: 100,
      },
      hustleMeter: 40,
      comboMultiplier: 1,
      comboStreak: 0,
      distanceTraveledMeters: 0,
      targetDistanceMeters: 3800,
      junctions: junctions,
      activeJunctionIndex: 0,
      activeDelivery: null,
      availableDelivery: null,
      house: DEFAULT_HOUSE,
      inventory: DEFAULT_INVENTORY,
      messages: DEFAULT_MESSAGES,
      nepaBillDue: 4500,
      rentDue: 8000,
      gasStations: DEFAULT_GAS_STATIONS,
      roadsideShops: DEFAULT_ROADSIDE_SHOPS,
      isGasStationBayActive: false,
      activeShopId: null,
      activeCabinEvent: null,
      lastShiftResult: null,
      totalShiftsCompleted: saveData.totalShiftsCompleted || 0,
      isPaused: false,
    };
  });

  const syncGameStateFromSave = useCallback((loaded: SaveData) => {
    const baseBus = BUS_PRESETS[loaded.selectedBusId] || BUS_PRESETS.RUSTIC_VAN;
    const bus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
    bus.id = loaded.selectedBusId || 'RUSTIC_VAN';
    bus.upgrades = { ...bus.upgrades, ...(loaded.busUpgrades || {}) };
    bus.durability = loaded.busDurability ?? 100;
    bus.passengers = createInitialPassengers();
    const loadedMinutes = loaded.worldMinutes ?? 480;
    const loadedIsNight = isNightWorldMinutes(loadedMinutes);
    setSelectedTripMode(loadedIsNight ? 'NIGHT' : 'DAY');
    setDriverNameInput(loaded.playerName || 'Captain');
    setGameState((prev) => ({
      ...prev,
      screen: 'MENU',
      bus,
      dayNumber: loaded.dayNumber || 1,
      worldMinutes: loadedMinutes,
      shiftClockDisplay: formatWorldClock(loadedMinutes),
      isNightTrip: loadedIsNight,
      needsEndOfDayDeposit: Boolean(loaded.needsEndOfDayDeposit),
      walletNaira: loaded.walletNaira,
      bankBalanceNaira: loaded.bankBalanceNaira ?? 0,
      streetCred: loaded.streetCred,
      boostCanisters: loaded.boostCanisters ?? 2,
      needs: loaded.needs || prev.needs,
      totalShiftsCompleted: loaded.totalShiftsCompleted || 0,
    }));
    // Always spawn inside the player's house when starting or loading a save slot
    setIsHome2DOpen(true);
  }, []);

  const handleAdvanceWorldTime = useCallback(
    (deltaOrTargetMinutes: number, isAbsoluteTarget: boolean = false, advanceDay: boolean = false) => {
      const currentMins = gameState.worldMinutes ?? saveData.worldMinutes ?? 480;
      let nextMins = isAbsoluteTarget ? deltaOrTargetMinutes : currentMins + deltaOrTargetMinutes;
      const wrappedDay = !isAbsoluteTarget && nextMins >= 1440;
      nextMins = ((Math.floor(nextMins) % 1440) + 1440) % 1440;
      const nextDayNumber = (saveData.dayNumber || gameState.dayNumber || 1) + (advanceDay || wrappedDay ? 1 : 0);
      const nextIsNight = isNightWorldMinutes(nextMins);
      const nextClock = formatWorldClock(nextMins);

      setSelectedTripMode(nextIsNight ? 'NIGHT' : 'DAY');
      updateSave({ worldMinutes: nextMins, dayNumber: nextDayNumber });
      setGameState((prev) => ({
        ...prev,
        worldMinutes: nextMins,
        shiftClockDisplay: nextClock,
        isNightTrip: nextIsNight,
        dayNumber: nextDayNumber,
      }));
    },
    [gameState.worldMinutes, gameState.dayNumber, saveData.worldMinutes, saveData.dayNumber, updateSave]
  );

  // Keep gameState wallet & bank in sync with saveData
  useEffect(() => {
    setGameState((prev) => ({
      ...prev,
      walletNaira: saveData.walletNaira,
      bankBalanceNaira: saveData.bankBalanceNaira ?? 0,
      dayNumber: saveData.dayNumber || prev.dayNumber,
      needsEndOfDayDeposit: Boolean(saveData.needsEndOfDayDeposit),
    }));
  }, [saveData.walletNaira, saveData.bankBalanceNaira, saveData.dayNumber, saveData.needsEndOfDayDeposit]);

  // Audio toggle
  const toggleAudio = () => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  };

  // Update both Wallet and Bank balances from POS or Bank Hall Teller
  const handleUpdateWalletAndBank = useCallback(
    (newWallet: number, newBank: number, logMessage: string) => {
      const cleanWallet = Math.max(0, Math.round(newWallet));
      const cleanBank = Math.max(0, Math.round(newBank));
      const madeDeposit = cleanBank > (saveData.bankBalanceNaira ?? 0);
      const depositedDayCash = madeDeposit || cleanWallet <= 5000;
      const nextNeedsDeposit = depositedDayCash ? false : Boolean(saveData.needsEndOfDayDeposit);
      const nextHasDeposited = Boolean(saveData.hasDepositedToBank) || madeDeposit;
      updateSave({
        walletNaira: cleanWallet,
        bankBalanceNaira: cleanBank,
        needsEndOfDayDeposit: nextNeedsDeposit,
        hasDepositedToBank: nextHasDeposited,
      });
      setGameState((prev) => ({
        ...prev,
        walletNaira: cleanWallet,
        bankBalanceNaira: cleanBank,
        needsEndOfDayDeposit: nextNeedsDeposit,
      }));
      addFeedMessage(logMessage);
    },
    [updateSave, addFeedMessage, saveData.bankBalanceNaira, saveData.needsEndOfDayDeposit, saveData.hasDepositedToBank]
  );

  // One-tap End-of-Day Bank Deposit (keeps ₦5,000 working pocket float, banks excess cash)
  const handleEndOfDayDeposit = useCallback(() => {
    const floatTarget = 5000;
    const depositAmount = Math.max(0, walletNaira - floatTarget);
    const nextWallet = depositAmount > 0 ? floatTarget : walletNaira;
    const nextBank = bankBalanceNaira + depositAmount;
    const nextDay = (saveData.dayNumber || gameState.dayNumber || 1) + 1;

    soundEngine.playBankTellerStamp();
    soundEngine.playCoin();

    updateSave({
      walletNaira: nextWallet,
      bankBalanceNaira: nextBank,
      needsEndOfDayDeposit: false,
      hasDepositedToBank: Boolean(saveData.hasDepositedToBank) || depositAmount > 0,
      dayNumber: nextDay,
    });
    setGameState((prev) => ({
      ...prev,
      walletNaira: nextWallet,
      bankBalanceNaira: nextBank,
      needsEndOfDayDeposit: false,
      dayNumber: nextDay,
    }));
    addFeedMessage(
      depositAmount > 0
        ? `🏛️ END-OF-DAY DEPOSIT: Banked ₦${depositAmount.toLocaleString()} (kept ₦5,000 change float)! Ready for Day ${nextDay}.`
        : `✅ END-OF-DAY CLEARANCE: Pocket float balanced. Ready for Day ${nextDay}.`
    );
  }, [walletNaira, bankBalanceNaira, saveData.dayNumber, gameState.dayNumber, updateSave, addFeedMessage]);

  // Start 3D Mission
  const handleStartMission = (mission: MissionGoal) => {
    if (saveData.needsEndOfDayDeposit && walletNaira > 5000) {
      addFeedMessage('🏛️ END-OF-DAY RULE: Deposit your excess day cash into the bank before starting a new trip!');
      openPosOrBank('BANK_HALL');
      return;
    }

    const tripCfg = TRIP_CONFIGS[selectedTripMode];
    const baseBus = BUS_PRESETS[selectedBusId] || BUS_PRESETS['RUSTIC_VAN'];
    const bus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
    bus.upgrades = { ...bus.upgrades, ...(saveData.busUpgrades || {}), ...gameState.bus.upgrades };
    bus.passengers = createInitialPassengers();
    const junctions = JSON.parse(JSON.stringify(DEFAULT_JUNCTIONS));

    setGameState((prev) => ({
      ...prev,
      screen: 'SHIFT_ACTIVE',
      activeShift: {
        ...tripCfg,
        title: mission.title,
        subtitle: mission.location,
        durationSeconds: mission.timeLimitSec,
      },
      isNightTrip: tripCfg.isNight,
      shiftTimeRemaining: mission.timeLimitSec,
      shiftClockDisplay: tripCfg.startTime,
      bus: bus,
      conductor: {
        ...prev.conductor,
        collectedCash: 0,
      },
      distanceTraveledMeters: 0,
      targetDistanceMeters: mission.targetDistanceMeters,
      junctions: junctions,
      activeJunctionIndex: 0,
      activeDelivery: null,
      availableDelivery: null,
      activeCabinEvent: null,
      lastShiftResult: null,
    }));

    addFeedMessage(
      `🎯 MISSION STARTED: ${mission.title} (${tripCfg.title})! Take off for ${mission.location}!`
    );
    soundEngine.playHorn(bus.upgrades.musicalHorn);
  };

  // Start Career Trip from current in-game time (Day or Night chosen automatically by current clock)
  const handleStartShift = (isMultiplayerConvoy: boolean = false) => {
    if (saveData.needsEndOfDayDeposit && walletNaira > 5000) {
      addFeedMessage('🏛️ END-OF-DAY RULE: Deposit your excess day cash at the bank before starting tomorrow!');
      openPosOrBank('BANK_HALL');
      return;
    }

    const currentMinutes = gameState.worldMinutes ?? saveData.worldMinutes ?? 480;
    const currentIsNight = isNightWorldMinutes(currentMinutes);
    const currentClock = formatWorldClock(currentMinutes);
    const shift = TRIP_CONFIGS[currentIsNight ? 'NIGHT' : 'DAY'];
    const baseBus = BUS_PRESETS[selectedBusId] || BUS_PRESETS['RUSTIC_VAN'];
    const bus: typeof baseBus = JSON.parse(JSON.stringify(baseBus));
    bus.upgrades = { ...bus.upgrades, ...(saveData.busUpgrades || {}), ...gameState.bus.upgrades };
    bus.durability = saveData.busDurability ?? gameState.bus.durability ?? 100;
    bus.passengers = createInitialPassengers();
    const junctions = JSON.parse(JSON.stringify(DEFAULT_JUNCTIONS));

    setGameState((prev) => ({
      ...prev,
      screen: 'SHIFT_ACTIVE',
      activeShift: isMultiplayerConvoy
        ? {
            ...shift,
            title: `MP Convoy (${mpRoomCode}) • ${shift.title}`,
            baseTrafficDensity: 0.85,
          }
        : shift,
      isNightTrip: currentIsNight,
      needsEndOfDayDeposit: false,
      shiftTimeRemaining: shift.durationSeconds,
      shiftClockDisplay: currentClock,
      worldMinutes: currentMinutes,
      bus: bus,
      conductor: {
        ...prev.conductor,
        collectedCash: 0,
      },
      distanceTraveledMeters: 0,
      targetDistanceMeters: 3800,
      junctions: junctions,
      activeJunctionIndex: 0,
      activeDelivery: null,
      availableDelivery: null,
      activeCabinEvent: null,
      lastShiftResult: null,
    }));

    addFeedMessage(
      isMultiplayerConvoy
        ? `🌐 MULTIPLAYER CONVOY LIVE (Room ${mpRoomCode}): Race rival Danfos from Ikeja Along ➔ Maryland ➔ Oshodi ➔ CMS!`
        : currentIsNight
        ? `🌙 NIGHT SHIFT (${currentClock}): Headlights & +60% fares active! Start engine to move.`
        : `☀️ DAY SHIFT (${currentClock}): Parked at Oshodi Motor Park! Start your engine and pull out onto the road.`
    );
    soundEngine.playHorn(bus.upgrades.musicalHorn);
  };

  // Finish Day / Route — 100% Exact Ledger (Wallet already updated in real time; requires Bank Deposit at End of Day!)
  const handleFinishShift = useCallback(
    (terminalReached: boolean = true, summary?: ShiftLedgerSummary) => {
      soundEngine.stopEngine();

      setGameState((prev) => {
        const faresCollected = Math.round(summary ? summary.faresCollected : prev.conductor.collectedCash);
        const waybillEarnings = Math.round(summary ? summary.waybillEarnings : 0);
        const passengersDelivered = summary ? summary.passengersDelivered : 0;
        const passengersLost = summary?.passengersLost || 0;
        const fuelAndRepairsCost = Math.round(summary ? summary.fuelAndRepairsCost : 0);
        const bribesSettled = Math.round(summary ? summary.bribesSettled : 0);
        const netProfit = faresCollected + waybillEarnings - fuelAndRepairsCost - bribesSettled;
        const earnedCred = Math.max(0, Math.floor((faresCollected + waybillEarnings) / 200)) + (terminalReached ? 25 : 5);
        const currentDay = prev.dayNumber || 1;
        const requiresDeposit = prev.walletNaira > 5000;

        const result: ShiftResultData = {
          shiftId: prev.activeShift.id,
          shiftTitle: prev.activeShift.title,
          dayNumber: currentDay,
          isNightTrip: prev.isNightTrip,
          totalFaresCollected: faresCollected,
          waybillEarnings,
          passengersDelivered,
          passengersLost,
          unionLevyPaid: 0,
          fuelAndRepairsCost,
          bribesSettled,
          netProfit,
          maxCombo: Math.max(prev.comboMultiplier, 1),
          hustleScore: Math.floor(passengersDelivered * 25 + prev.distanceTraveledMeters / 10),
          streetCredEarned: earnedCred,
          terminalReached: terminalReached,
        };

        const finalWallet = prev.walletNaira;
        const finalCred = prev.streetCred + earnedCred;
        const nextTotalShifts = (prev.totalShiftsCompleted || 0) + 1;

        updateSave({
          walletNaira: finalWallet,
          streetCred: finalCred,
          totalShiftsCompleted: nextTotalShifts,
          needsEndOfDayDeposit: requiresDeposit,
        });

        return {
          ...prev,
          walletNaira: finalWallet,
          streetCred: finalCred,
          needsEndOfDayDeposit: requiresDeposit,
          screen: 'SHIFT_RESULTS',
          lastShiftResult: result,
          totalShiftsCompleted: nextTotalShifts,
        };
      });
    },
    [updateSave]
  );

  // Purchase Upgrade (Pays from Wallet Cash)
  const handlePurchaseUpgrade = (upgradeId: keyof BusUpgrades, cost: number) => {
    if (walletNaira < cost) {
      addFeedMessage(
        `⚠️ Insufficient Wallet Cash! Need ₦${cost.toLocaleString()} in your wallet. Withdraw cash from POS or Bank!`
      );
      return;
    }
    setWalletNaira((w: number) => w - cost);
    soundEngine.playUpgradeChime();

    setGameState((prev) => ({
      ...prev,
      walletNaira: prev.walletNaira - cost,
      bus: {
        ...prev.bus,
        upgrades: { ...prev.bus.upgrades, [upgradeId]: true },
      },
    }));
    addFeedMessage(`🔧 3D UPGRADE FITTED: ${upgradeId} installed on the Danfo!`);
  };

  // Hire Conductor
  const handleHireConductor = (conductorId: string | null) => {
    if (!conductorId) {
      setGameState((prev) => ({
        ...prev,
        conductor: {
          ...prev.conductor,
          hasConductor: false,
          name: 'Solo Driver',
          nickname: 'Owner-Driver',
        },
      }));
      addFeedMessage('🚗 SOLO DRIVER MODE: No conductor. Open the door and collect fares (Key C) yourself!');
      setIsConductorModalOpen(false);
      return;
    }

    const profile = CONDUCTOR_ROSTER.find((c) => c.id === conductorId);
    if (!profile) return;

    if (walletNaira < profile.dailyFee) {
      addFeedMessage(`⚠️ Need ₦${profile.dailyFee.toLocaleString()} cash in Wallet to hire ${profile.name}!`);
      return;
    }

    setWalletNaira((w: number) => w - profile.dailyFee);
    soundEngine.playDoorSlap();

    setGameState((prev) => ({
      ...prev,
      walletNaira: prev.walletNaira - profile.dailyFee,
      conductor: {
        ...prev.conductor,
        hasConductor: true,
        id: profile.id,
        name: profile.name,
        nickname: profile.nickname,
      },
    }));

    addFeedMessage(`🧑🏾‍🦱 HIRED: ${profile.name} (${profile.nickname}) is on duty at the passenger door!`);
    setIsConductorModalOpen(false);
  };

  const handleConductorAction = useCallback(
    (action: 'CALLING' | 'COLLECTING' | 'SLAPPING_VAN' | 'SETTLING' | 'GIVE_CHANGE') => {
      if (action === 'CALLING') {
        soundEngine.playDoorSlap();
        addFeedMessage('Conductor: "OSHODI / IKEJA / YABA / CMS DIRECT! ENTER WITH YOUR CHANGE O!"');
      } else if (action === 'SLAPPING_VAN') {
        soundEngine.playDoorSlap();
        addFeedMessage('Conductor slaps van side: "GBAM-GBAM! Oya oya move!"');
      } else if (action === 'COLLECTING') {
        soundEngine.playCoin();
        addFeedMessage('Conductor collected cash fares from onboard passengers!');
      } else if (action === 'GIVE_CHANGE') {
        soundEngine.playCoin();
        addFeedMessage('🪙 CHANGE BALANCED: Conductor gave passenger crisp change!');
      }
    },
    [addFeedMessage]
  );

  const unreadCount = gameState.messages?.filter((m) => m.unread).length || 0;
  const activeBusPreset = BUS_PRESETS[selectedBusId] || BUS_PRESETS['RUSTIC_VAN'];

  // Drain Needs globally every 5 seconds while driving
  useEffect(() => {
    if (gameState.screen !== 'SHIFT_ACTIVE') return;
    const interval = setInterval(() => {
      setGameState((prev) => {
        const n = prev.needs;
        return {
          ...prev,
          needs: {
            hunger: Math.max(0, n.hunger - 0.5),
            energy: Math.max(0, n.energy - 0.3),
            fun: Math.max(0, n.fun - 0.4),
            social: Math.max(0, n.social - 0.2),
            hygiene: Math.max(0, n.hygiene - 0.1),
            bladder: Math.max(0, n.bladder - 0.6),
          },
        };
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [gameState.screen]);

  if (showSplash) {
    return <SplashLoadingScreen onFinishLoading={() => setShowSplash(false)} />;
  }

  if (pendingNewSlotId !== null) {
    return (
      <CharacterCreation
        slotId={pendingNewSlotId}
        onCancel={() => setPendingNewSlotId(null)}
        onComplete={(payload: NewGameSlotPayload) => {
          const created = startNewSlot(pendingNewSlotId, payload);
          syncGameStateFromSave(created);
          setPendingNewSlotId(null);
          addFeedMessage(
            `🎉 Slot 0${pendingNewSlotId} ready! Welcome to Lagos, ${created.playerName}! Your customized ${
              (BUS_PRESETS[created.selectedBusId] || BUS_PRESETS.RUSTIC_VAN).name
            } is parked at Oshodi.`
          );
        }}
      />
    );
  }

  if (activeSlotId === null) {
    return (
      <SaveSlotMenu
        slots={slots}
        onLoadSlot={(slotId) => {
          const loaded = loadSlot(slotId);
          if (loaded) {
            syncGameStateFromSave(loaded);
            addFeedMessage(`✅ Resumed Slot 0${slotId}: Welcome back, ${loaded.playerName}!`);
          }
        }}
        onStartNewSlot={(slotId) => {
          setPendingNewSlotId(slotId);
        }}
        onDeleteSlot={(slotId) => {
          deleteSlot(slotId);
        }}
      />
    );
  }

  const isAnyBuildingOverlayOpen =
    isBankModalOpen ||
    isHome2DOpen ||
    isInventoryOpen ||
    isMapOpen ||
    isPhoneOpen ||
    isConductorModalOpen ||
    isKoloOpen ||
    isAjoOpen;

  if (isHome2DOpen && gameState.screen !== 'SHIFT_ACTIVE') {
    return (
      <>
        <PlayerHome2D
          gameState={{
            ...gameState,
            walletNaira: saveData.walletNaira,
            bankBalanceNaira: saveData.bankBalanceNaira ?? 0,
            streetCred: saveData.streetCred,
          }}
          homeTierIndex={saveData.homeTierIndex ?? 0}
          ownedFurniture={saveData.ownedFurniture ?? []}
          onUpdateHomeState={(updates) => updateSave(updates)}
          onUpdateWalletAndCred={(walletDelta, credDelta = 0, staminaSet) => {
            const currentWallet = saveData.walletNaira;
            const currentCred = saveData.streetCred;
            const nextWallet = Math.max(0, currentWallet + walletDelta);
            const nextCred = Math.max(0, currentCred + credDelta);
            updateSave({ walletNaira: nextWallet, streetCred: nextCred });
            setGameState((prev) => ({
              ...prev,
              walletNaira: nextWallet,
              streetCred: nextCred,
              needs: staminaSet
                ? { ...prev.needs, energy: staminaSet, hunger: Math.max(prev.needs.hunger, 85) }
                : prev.needs,
            }));
          }}
          onGoToDrive={() => {
            setIsHome2DOpen(false);
            handleStartShift(false);
          }}
          onAdvanceTime={handleAdvanceWorldTime}
          ctaLabel="🚗 GO TO WORK / DRIVE"
          onOpenPhone={() => setIsPhoneOpen(true)}
          onOpenPosOrBank={openPosOrBank}
          onBackToMenu={() => {
            setIsHome2DOpen(false);
            setGameState((prev) => ({ ...prev, screen: 'MENU' }));
          }}
        />
        <PhoneModal
          isOpen={isPhoneOpen}
          onClose={() => setIsPhoneOpen(false)}
          gameState={gameState}
          setGameState={setGameState}
          addFeedMessage={addFeedMessage}
          onOpenPosOrBank={openPosOrBank}
          onUpdateBalances={handleUpdateWalletAndBank}
          onStartShift={() => {
            setIsPhoneOpen(false);
            setIsHome2DOpen(false);
            handleStartShift(false);
          }}
        />
        <BankBuilding2D
          isOpen={isBankModalOpen}
          initialMode={bankModalMode}
          onClose={() => setIsBankModalOpen(false)}
          walletNaira={walletNaira}
          bankBalanceNaira={bankBalanceNaira}
          playerName={saveData.playerName || 'Captain'}
          onUpdateBalances={handleUpdateWalletAndBank}
        />
      </>
    );
  }

  return (
    <div className="w-full h-[100dvh] max-h-[100dvh] fixed inset-0 bg-stone-950 text-stone-100 flex flex-col overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]">
      {/* TOP DANFO HAZARD STRIPE ACCENT (Only in Menu/Results) */}
      {gameState.screen !== 'SHIFT_ACTIVE' && (
        <div
          className="w-full h-1.5 shrink-0"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, #facc15 0px, #facc15 16px, #0c0a09 16px, #0c0a09 32px)',
          }}
        />
      )}

      {/* CLEAN 3-ZONE HEADER BAR (NO DEALERSHIP CLUTTER) */}
      <header
        className={`min-h-14 py-2 sm:py-0 sm:h-16 border-b px-3 sm:px-6 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 z-50 shrink-0 transition-colors ${
          gameState.screen === 'SHIFT_ACTIVE'
            ? 'hidden'
            : 'bg-stone-900/95 border-stone-800 backdrop-blur-md shadow-xl'
        }`}
      >
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 order-1">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-amber-400 rounded-xl border-2 border-stone-950 flex items-center justify-center font-black font-['Bungee'] text-stone-950 text-base sm:text-lg shadow-md">
            🚌
          </div>
          <div>
            <h1 className="font-black text-sm sm:text-lg tracking-wide text-amber-400 font-['Bungee'] leading-none whitespace-nowrap">
              DANFO EXPRESS
            </h1>
            <div className="text-[10px] sm:text-[11px] font-mono text-stone-400 mt-0.5 tabular-nums">
              {saveData.playerName || 'Captain'} · {streetCred} Cred
            </div>
          </div>
        </div>

        {/* Zone 2: Clean 3-Mode Navigation (SINGLE PLAYER | MULTIPLAYER | SETTINGS) */}
        <nav className="order-3 sm:order-2 w-full sm:w-auto grid grid-cols-3 sm:flex items-center gap-1 sm:gap-1.5 bg-stone-950 p-1 sm:p-1.5 rounded-2xl border border-stone-800">
          <button
            onClick={() => setMainMenuTab('SINGLE_PLAYER')}
            className={`px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 text-center ${
              mainMenuTab === 'SINGLE_PLAYER'
                ? 'bg-amber-400 text-stone-950 font-black shadow'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            Single Player
          </button>
          <button
            onClick={() => setMainMenuTab('MULTIPLAYER')}
            className={`px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 text-center ${
              mainMenuTab === 'MULTIPLAYER'
                ? 'bg-amber-400 text-stone-950 font-black shadow'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            Multiplayer
          </button>
          <button
            onClick={() => setMainMenuTab('SETTINGS')}
            className={`px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 text-center ${
              mainMenuTab === 'SETTINGS'
                ? 'bg-amber-400 text-stone-950 font-black shadow'
                : 'text-stone-400 hover:text-white'
            }`}
          >
            Settings
          </button>
        </nav>

        {/* Zone 3: Save Slot Switcher & Audio Toggle */}
        <div className="flex items-center gap-2 shrink-0 order-2 sm:order-3">
          <button
            onClick={() => {
              setGameState((prev) => ({ ...prev, screen: 'MENU' }));
              exitToSlotMenu();
            }}
            className="px-2.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 font-mono font-bold text-[11px] transition-colors cursor-pointer"
            title="Switch Save Slot"
          >
            Slot 0{activeSlotId}
          </button>
          <button
            onClick={toggleAudio}
            className="p-2 sm:p-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors cursor-pointer"
            title="Toggle Audio"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
          </button>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main
        className={`relative overflow-hidden flex flex-col ${
          gameState.screen === 'SHIFT_ACTIVE' ? 'absolute inset-0 w-full h-full' : 'flex-1'
        }`}
      >
        {/* ════════════════════════════════════════════════════════════════ */}
        {/* CLEAN MAIN MENU (SINGLE PLAYER | MULTIPLAYER | SETTINGS)        */}
        {/* ════════════════════════════════════════════════════════════════ */}
        {gameState.screen === 'MENU' && (
          <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 max-w-4xl mx-auto w-full flex flex-col justify-start sm:justify-center">
            {/* ──────────────────────────────────────────────────────────── */}
            {/* 1. SINGLE PLAYER VIEW                                        */}
            {/* ──────────────────────────────────────────────────────────── */}
            {mainMenuTab === 'SINGLE_PLAYER' && (
              <div className="bg-stone-900/95 border-2 border-stone-800 rounded-3xl p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-2xl backdrop-blur-md">
                {/* Hero Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-stone-800/80 pb-4 sm:pb-5">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 shrink-0 rounded-2xl bg-amber-400 border-2 border-amber-200 flex items-center justify-center text-2xl sm:text-3xl shadow-lg">
                      🚌
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] sm:text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
                        Day {saveData.dayNumber || 1} · Lagos Expressway
                      </div>
                      <h2 className="text-xl sm:text-3xl font-black font-['Bungee'] text-white leading-tight">
                        {activeBusPreset.name}
                      </h2>
                      <div className="text-xs text-stone-400 font-mono mt-0.5">
                        {activeBusPreset.capacity} Seats · {activeBusPreset.maxSpeed} km/h Max Speed · Cash Float: <span className="text-emerald-400 font-bold">₦{walletNaira.toLocaleString()}</span> · Bank: <span className="text-sky-400 font-bold">₦{bankBalanceNaira.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-stone-950 px-4 py-2 rounded-2xl border border-stone-800 text-right font-mono">
                    <div className="text-[10px] text-stone-400 uppercase">Driver Street Cred</div>
                    <div className="text-sm font-black text-amber-400">{streetCred} Cred</div>
                  </div>
                </div>

                {/* Day Trip vs Night Trip Selection */}
                <div className="space-y-3">
                  <div className="text-xs font-mono text-stone-300 font-bold uppercase tracking-wider">
                    Choose Trip Time:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(Object.keys(TRIP_CONFIGS) as TripTimeMode[]).map((tKey) => {
                      const cfg = TRIP_CONFIGS[tKey];
                      const isSelected = selectedTripMode === tKey;
                      return (
                        <button
                          key={tKey}
                          onClick={() => setSelectedTripMode(tKey)}
                          className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                            isSelected
                              ? cfg.isNight
                                ? 'bg-indigo-500/20 border-indigo-400 text-white shadow-lg'
                                : 'bg-amber-400/20 border-amber-400 text-white shadow-lg'
                              : 'bg-stone-950/80 border-stone-800 text-stone-400 hover:border-stone-700'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between text-xs font-mono font-bold">
                              <span className={cfg.isNight ? 'text-indigo-300' : 'text-amber-400'}>
                                {cfg.isNight ? '🌙 ' : '☀️ '}
                                {cfg.startTime}
                              </span>
                              <span className={cfg.isNight ? 'text-emerald-400' : 'text-stone-300'}>
                                {cfg.isNight ? '+60% Fares · Police 50/50' : 'Standard Fares'}
                              </span>
                            </div>
                            <div className="font-black text-base text-white mt-1.5">{cfg.title}</div>
                            <p className="text-xs text-stone-300 mt-1">{cfg.subtitle}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Mandatory End-of-Day Bank Deposit Reminder if Day Cash exceeds ₦5,000 float */}
                {saveData.needsEndOfDayDeposit && walletNaira > 5000 && (
                  <div className="bg-amber-950/60 border border-amber-400/70 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-mono font-black text-amber-300 uppercase">
                        End-of-Day Bank Deposit Required
                      </div>
                      <p className="text-xs text-stone-200 mt-0.5">
                        Deposit your ₦{(walletNaira - 5000).toLocaleString()} earnings to Eko Zenith Bank (keeping your ₦5,000 change float) before starting Day {(saveData.dayNumber || 1) + 1}.
                      </p>
                    </div>
                    <button
                      onClick={handleEndOfDayDeposit}
                      className="px-4 py-2.5 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-mono text-xs rounded-xl shrink-0 cursor-pointer"
                    >
                      DEPOSIT TO BANK
                    </button>
                  </div>
                )}

                {/* Primary PLAY Button */}
                <button
                  onClick={() => handleStartShift(false)}
                  className="w-full py-5 px-8 bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-stone-950 font-black font-['Bungee'] text-lg sm:text-xl rounded-2xl shadow-[0_8px_30px_rgba(250,204,21,0.35)] flex items-center justify-center gap-3 transition-all cursor-pointer"
                >
                  <span>START ENGINE &amp; DRIVE</span>
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 2. MULTIPLAYER VIEW (LAGOS CONVOY & HIGHWAY TURF LOBBY)      */}
            {/* ──────────────────────────────────────────────────────────── */}
            {mainMenuTab === 'MULTIPLAYER' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left 7 Cols: Multiplayer Mode & Active Lagos Rooms */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-xl font-black font-['Bungee'] text-amber-400">
                          LAGOS MULTIPLAYER CONVOY LOBBY
                        </h2>
                        <p className="text-xs text-stone-400 mt-0.5">
                          Compete with rival Danfo drivers for commuters along Ikeja ➔ Oshodi ➔ CMS
                        </p>
                      </div>
                      <div className="font-mono text-xs bg-stone-950 border border-stone-800 px-3 py-1.5 rounded-xl text-emerald-400 font-bold">
                        Room Code: {mpRoomCode}
                      </div>
                    </div>

                    {/* Multiplayer Game Mode Selector */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        {
                          id: 'EXPRESS_RACE' as const,
                          title: 'Oshodi–CMS Sprint',
                          desc: '4 Danfos race from Ikeja Along to CMS Marina.',
                        },
                        {
                          id: 'TURF_WAR' as const,
                          title: 'Passenger Turf War',
                          desc: 'Poach waiting commuters at 20 bus stops before rivals.',
                        },
                        {
                          id: 'CONVOY_CRUISE' as const,
                          title: 'Lagos Convoy Cruise',
                          desc: 'Open highway convoy with side-street shortcuts.',
                        },
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setMpMode(m.id)}
                          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                            mpMode === m.id
                              ? 'bg-amber-400/15 border-amber-400 text-white'
                              : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                          }`}
                        >
                          <div className="font-bold text-xs text-amber-400">{m.title}</div>
                          <p className="text-[11px] text-stone-300 mt-1">{m.desc}</p>
                        </button>
                      ))}
                    </div>

                    {/* Active Lagos Highway Lobbies */}
                    <div className="space-y-2">
                      <div className="text-xs font-mono text-stone-400 font-semibold">
                        Select Active Lagos Server Room
                      </div>
                      {[
                        {
                          id: 'lobby-oshodi-1',
                          name: 'Oshodi Underbridge Express #01',
                          route: 'Ikeja Along ➔ Maryland ➔ Oshodi ➔ CMS',
                          players: '3 / 4 Drivers',
                          code: 'EKO-409',
                        },
                        {
                          id: 'lobby-yaba-2',
                          name: 'Yaba / Ojuelegba Rush Hour #02',
                          route: 'Palmgrove ➔ Jibowu ➔ Yaba ➔ Costain',
                          players: '2 / 4 Drivers',
                          code: 'YBA-218',
                        },
                        {
                          id: 'lobby-island-3',
                          name: 'CMS Marina Night Convoy #03',
                          route: 'Obanikoro ➔ Stadium ➔ CMS Terminal',
                          players: '4 / 4 Drivers',
                          code: 'CMS-884',
                        },
                      ].map((room) => (
                        <button
                          key={room.id}
                          onClick={() => {
                            setSelectedLobbyId(room.id);
                            setMpRoomCode(room.code);
                            soundEngine.playHorn(false);
                          }}
                          className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                            selectedLobbyId === room.id
                              ? 'bg-stone-950 border-amber-400 text-white'
                              : 'bg-stone-950/60 border-stone-800 text-stone-400 hover:border-stone-700'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-xs text-white">{room.name}</div>
                            <div className="text-[11px] font-mono text-stone-400 mt-0.5">{room.route}</div>
                          </div>
                          <div className="text-right font-mono">
                            <div className="text-xs font-bold text-emerald-400">{room.players}</div>
                            <div className="text-[10px] text-stone-500">{room.code}</div>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Launch Multiplayer Convoy Run */}
                    <button
                      onClick={() => handleStartShift(true)}
                      className="w-full py-4 px-6 bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-base rounded-2xl shadow-lg flex items-center justify-center gap-3 cursor-pointer"
                    >
                      <Globe className="w-5 h-5" />
                      <span>JOIN ROOM ({mpRoomCode}) &amp; LAUNCH CONVOY</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Right 5 Cols: Motor Park Radio & Quick Pidgin Callouts */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 flex flex-col justify-between space-y-4 h-full">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-black font-['Bungee'] text-amber-400 flex items-center gap-2">
                          <Radio className="w-4 h-4 text-emerald-400" />
                          <span>PARK CB RADIO CHAT</span>
                        </h3>
                        <span className="text-[11px] font-mono text-stone-400">Channel 19 · Lagos Mainland</span>
                      </div>

                      <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 space-y-2.5 max-h-[240px] overflow-y-auto font-mono text-xs">
                        {mpChatLog.map((entry, idx) => (
                          <div key={idx} className="border-b border-stone-900 pb-2 last:border-none last:pb-0">
                            <div className="flex justify-between text-[10px] text-stone-500">
                              <span className="font-bold text-amber-400">{entry.sender}</span>
                              <span>{entry.time}</span>
                            </div>
                            <div className="text-stone-200 mt-0.5">{entry.text}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-[11px] font-mono text-stone-400">Send Quick Pidgin Radio Callout:</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {[
                          'No dulling! Clear road o!',
                          'Oshodi straight, follow my back!',
                          'LASTMA dey Maryland Underbridge!',
                          'My Danfo full ground, see you at CMS!',
                        ].map((msg) => (
                          <button
                            key={msg}
                            onClick={() => {
                              soundEngine.playDoorSlap();
                              setMpChatLog((prev) => [
                                ...prev,
                                {
                                  sender: saveData.playerName || 'Captain',
                                  text: msg,
                                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                                },
                              ]);
                            }}
                            className="p-2 rounded-xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-[11px] font-mono text-stone-300 hover:text-amber-300 text-left transition-colors cursor-pointer"
                          >
                            "{msg}"
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 3. SETTINGS VIEW (AUDIO, NIGERIAN BANK SOUNDS, PWA, SAVE)   */}
            {/* ──────────────────────────────────────────────────────────── */}
            {mainMenuTab === 'SETTINGS' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left 6 Cols: Audio & Nigerian Bank Soundboard */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="bg-stone-900 border border-stone-800 rounded-3xl p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-base sm:text-lg font-black font-['Bungee'] text-amber-400">
                          AUDIO &amp; NIGERIAN BANK SOUNDS
                        </h2>
                        <p className="text-xs text-stone-400">
                          Configure game sound effects and preview the Nigerian Banking Hall audio synthesizer
                        </p>
                      </div>
                      <button
                        onClick={toggleAudio}
                        className={`px-4 py-2 rounded-xl font-mono text-xs font-black cursor-pointer shrink-0 ${
                          isMuted
                            ? 'bg-rose-500 text-white'
                            : 'bg-emerald-500 text-stone-950'
                        }`}
                      >
                        {isMuted ? 'Audio Muted' : 'Audio Active'}
                      </button>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-stone-800">
                      <div className="text-xs font-mono text-stone-400 font-semibold">
                        Preview Nigerian Bank &amp; Street Sound Effects:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          onClick={() => soundEngine.playBankQueueChime('B-044', 2, true)}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-amber-300 flex items-center justify-between cursor-pointer"
                        >
                          <span>🔔 Bank Hall Queue Call</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>

                        <button
                          onClick={() => soundEngine.playBankCashCounter()}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-emerald-300 flex items-center justify-between cursor-pointer"
                        >
                          <span>💵 Naira Counting Machine</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>

                        <button
                          onClick={() => soundEngine.playBankDoorMantrap()}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-sky-300 flex items-center justify-between cursor-pointer"
                        >
                          <span>🚪 Security Mantrap Door</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>

                        <button
                          onClick={() => soundEngine.playBankTellerStamp()}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-rose-300 flex items-center justify-between cursor-pointer"
                        >
                          <span>💮 Bank Teller Rubber Stamp</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>

                        <button
                          onClick={() => soundEngine.playPosBeep(true)}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-stone-200 flex items-center justify-between cursor-pointer"
                        >
                          <span>💳 POS Terminal Approval</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>

                        <button
                          onClick={() => soundEngine.playHorn(false)}
                          className="p-3 rounded-2xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-left font-mono text-xs text-amber-400 flex items-center justify-between cursor-pointer"
                        >
                          <span>📯 Danfo Air Horn</span>
                          <Volume2 className="w-4 h-4 shrink-0" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right 6 Cols: Driver Profile, PWA Install & Save Management */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 space-y-4">
                    <h2 className="text-lg font-black font-['Bungee'] text-amber-400">
                      DRIVER PROFILE &amp; APP SETTINGS
                    </h2>

                    {/* Driver Name */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono text-stone-400 block">Driver Callsign / Name:</label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={driverNameInput}
                          onChange={(e) => setDriverNameInput(e.target.value)}
                          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-800 text-sm font-mono text-white focus:outline-none focus:border-amber-400"
                        />
                        <button
                          onClick={() => {
                            if (driverNameInput.trim()) {
                              updateSave({ playerName: driverNameInput.trim() });
                              soundEngine.playCoin();
                            }
                          }}
                          className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-mono font-black text-xs cursor-pointer shrink-0"
                        >
                          Save Name
                        </button>
                      </div>
                    </div>

                    {/* Driving Control Style (Buttons vs Steering Wheel) */}
                    <div className="pt-2 border-t border-stone-800 space-y-2">
                      <div className="text-xs font-bold text-white">Driving Steering Style</div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => updateSave({ drivingControlMode: 'STEERING_WHEEL' })}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-mono font-bold cursor-pointer transition-all ${
                            saveData.drivingControlMode === 'STEERING_WHEEL'
                              ? 'bg-amber-400 text-stone-950 border-amber-300 font-black'
                              : 'bg-stone-950 text-stone-300 border-stone-800 hover:border-stone-700'
                          }`}
                        >
                          Steering Wheel
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSave({ drivingControlMode: 'BUTTONS' })}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-mono font-bold cursor-pointer transition-all ${
                            saveData.drivingControlMode === 'BUTTONS'
                              ? 'bg-sky-400 text-stone-950 border-sky-300 font-black'
                              : 'bg-stone-950 text-stone-300 border-stone-800 hover:border-stone-700'
                          }`}
                        >
                          Left / Right Buttons
                        </button>
                      </div>
                    </div>

                    {/* Switch Save Slot */}
                    <div className="pt-2 border-t border-stone-800 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-white">Career Save Slots (3 Slots)</div>
                        <div className="text-[11px] text-stone-400">
                          Currently playing Slot 0{activeSlotId} ({saveData.playerName})
                        </div>
                      </div>
                      <button
                        onClick={() => exitToSlotMenu()}
                        className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-amber-300 font-mono font-bold text-xs cursor-pointer shrink-0"
                      >
                        Switch Slot
                      </button>
                    </div>

                    {/* Install App (Android / iOS) */}
                    <div className="pt-2 border-t border-stone-800 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-white">Install Danfo Express Web App</div>
                        <div className="text-[11px] text-stone-400">
                          Full-screen offline support for Android &amp; iPhone (Share ➔ Add to Home Screen)
                        </div>
                      </div>
                      <button
                        onClick={() => setShowPwaModal(true)}
                        className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-mono font-black text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Install App</span>
                      </button>
                    </div>

                    {/* Delete Active Save Slot */}
                    <div className="pt-2 border-t border-stone-800 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-rose-400">Clear Current Save Slot</div>
                        <div className="text-[11px] text-stone-400">
                          Deletes Slot 0{activeSlotId} and returns to the 3-slot menu
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          wipeSave();
                        }}
                        className="px-3.5 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-500/50 text-rose-300 font-mono font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Slot</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3D DRIVING SIMULATOR ACTIVE VIEW (Stays mounted & pauses cleanly behind 2D Bank/Home/Modals!) */}
        {gameState.screen === 'SHIFT_ACTIVE' && (
          <ThreeDrivingSimulator
            gameState={gameState}
            setGameState={setGameState}
            onFinishShift={handleFinishShift}
            onConductorAction={handleConductorAction}
            onHireConductor={() => setIsConductorModalOpen(true)}
            onOpenPhone={() => setIsPhoneOpen(true)}
            isPhoneOpen={isPhoneOpen}
            isOverlayOpen={isAnyBuildingOverlayOpen}
            busColorHex={saveData.busColorHex}
            busStripeColorHex={saveData.busStripeColorHex}
            drivingControlMode={saveData.drivingControlMode}
            onChangeDrivingControlMode={(mode: DrivingControlMode) => updateSave({ drivingControlMode: mode })}
            onOpenInventory={() => setIsInventoryOpen(true)}
            onOpenMap={() => setIsMapOpen(true)}
            onGoHome={() => setIsHome2DOpen(true)}
            onUpdateSave={updateSave}
            onOpenPosOrBank={openPosOrBank}
            actionFeed={actionFeed}
            addFeedMessage={addFeedMessage}
          />
        )}

        {/* 2D HOME OVERLAY WHEN ENTERED FROM ACTIVE SHIFT (Preserves Bus State & WebGL Context!) */}
        {isHome2DOpen && gameState.screen === 'SHIFT_ACTIVE' && (
          <PlayerHome2D
            gameState={{
              ...gameState,
              walletNaira: saveData.walletNaira,
              bankBalanceNaira: saveData.bankBalanceNaira ?? 0,
              streetCred: saveData.streetCred,
            }}
            homeTierIndex={saveData.homeTierIndex ?? 0}
            ownedFurniture={saveData.ownedFurniture ?? []}
            onUpdateHomeState={(updates) => updateSave(updates)}
            onUpdateWalletAndCred={(walletDelta, credDelta = 0, staminaSet) => {
              const currentWallet = saveData.walletNaira;
              const currentCred = saveData.streetCred;
              const nextWallet = Math.max(0, currentWallet + walletDelta);
              const nextCred = Math.max(0, currentCred + credDelta);
              updateSave({ walletNaira: nextWallet, streetCred: nextCred });
              setGameState((prev) => ({
                ...prev,
                walletNaira: nextWallet,
                streetCred: nextCred,
                needs: staminaSet
                  ? { ...prev.needs, energy: staminaSet, hunger: Math.max(prev.needs.hunger, 85) }
                  : prev.needs,
              }));
            }}
            onGoToDrive={() => {
              setIsHome2DOpen(false);
            }}
            onAdvanceTime={handleAdvanceWorldTime}
            ctaLabel="🚌 BACK TO BUS"
            onOpenPhone={() => setIsPhoneOpen(true)}
            onOpenPosOrBank={openPosOrBank}
            onBackToMenu={() => {
              setIsHome2DOpen(false);
              setGameState((prev) => ({ ...prev, screen: 'MENU' }));
            }}
          />
        )}

        {/* END OF DAY RESULTS & MANDATORY BANK DEPOSIT */}
        {gameState.screen === 'SHIFT_RESULTS' && gameState.lastShiftResult && (() => {
          const res = gameState.lastShiftResult;
          const mustDeposit = gameState.needsEndOfDayDeposit && walletNaira > 5000;
          const excessToBank = Math.max(0, walletNaira - 5000);
          return (
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-8 flex flex-col items-center justify-start sm:justify-center max-w-2xl mx-auto w-full">
              <div className="w-full bg-stone-900 border-2 border-amber-400/70 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5">
                <div className="text-center space-y-1">
                  <div className="text-amber-400 text-xs font-mono font-bold uppercase">
                    Day {res.dayNumber} · {res.isNightTrip ? '🌙 Night Trip' : '☀️ Day Trip'} Close-Out
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black font-['Bungee'] text-white">
                    {res.terminalReached ? 'ROUTE COMPLETED!' : 'END OF DAY LEDGER'}
                  </h2>
                  <p className="text-xs text-stone-400">
                    {res.passengersDelivered} passenger(s) dropped off safely · Exact Naira audit
                  </p>
                </div>

                <div className="space-y-2.5 bg-stone-950 p-3.5 sm:p-4 rounded-2xl border border-stone-800 text-xs sm:text-sm">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-stone-400">Passenger Fares Settled</span>
                    <span className="font-mono font-bold text-emerald-400 tabular-nums shrink-0">
                      +₦{res.totalFaresCollected.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-stone-400">Waybill Parcel Earnings</span>
                    <span className="font-mono font-bold text-emerald-400 tabular-nums shrink-0">
                      +₦{res.waybillEarnings.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2 text-rose-400">
                    <span className="text-stone-400">Fuel &amp; Repairs</span>
                    <span className="font-mono font-bold tabular-nums shrink-0">
                      -₦{res.fuelAndRepairsCost.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2 text-rose-400">
                    <span className="text-stone-400">Police Checkpoints &amp; Fines</span>
                    <span className="font-mono font-bold tabular-nums shrink-0">
                      -₦{res.bribesSettled.toLocaleString()}
                    </span>
                  </div>

                  <div className="h-px bg-stone-800 my-2" />

                  <div className="flex justify-between items-center gap-2 text-sm sm:text-base font-bold">
                    <span className="text-white">Net Day Profit</span>
                    <span className={`font-mono tabular-nums text-base sm:text-lg shrink-0 ${res.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {res.netProfit >= 0 ? '+' : '-'}₦{Math.abs(res.netProfit).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
                  <div className="p-2.5 sm:p-3 bg-stone-950 rounded-xl border border-stone-800 min-w-0">
                    <div className="text-[10px] text-stone-400 uppercase truncate">Pocket Cash</div>
                    <div className="text-xs sm:text-base font-mono font-bold text-emerald-400 tabular-nums truncate">
                      ₦{walletNaira.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-2.5 sm:p-3 bg-stone-950 rounded-xl border border-stone-800 min-w-0">
                    <div className="text-[10px] text-stone-400 uppercase truncate">Bank Balance</div>
                    <div className="text-xs sm:text-base font-mono font-bold text-sky-400 tabular-nums truncate">
                      ₦{bankBalanceNaira.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-2.5 sm:p-3 bg-stone-950 rounded-xl border border-stone-800 min-w-0">
                    <div className="text-[10px] text-stone-400 uppercase truncate">Street Cred</div>
                    <div className="text-xs sm:text-base font-mono font-bold text-amber-400 tabular-nums truncate">
                      +{res.streetCredEarned}
                    </div>
                  </div>
                </div>

                {mustDeposit ? (
                  <div className="bg-amber-950/60 border border-amber-400/70 rounded-2xl p-3.5 space-y-2.5">
                    <div className="text-xs font-mono font-black text-amber-300 uppercase">
                      End-of-Day Bank Deposit Required
                    </div>
                    <p className="text-xs text-stone-200 leading-relaxed">
                      Bank today&apos;s excess cash (<strong className="text-emerald-300">₦{excessToBank.toLocaleString()}</strong>) so you keep a clean <strong className="text-amber-300">₦5,000</strong> change float for the next day.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={handleEndOfDayDeposit}
                        className="flex-1 py-3 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black font-['Bungee'] rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Building2 className="w-4 h-4" />
                        <span>DEPOSIT ₦{excessToBank.toLocaleString()} TO BANK</span>
                      </button>
                      <button
                        onClick={() => openPosOrBank('BANK_HALL')}
                        className="py-3 px-4 bg-sky-500 hover:bg-sky-400 text-stone-950 font-black font-mono rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>BANK / POS</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-2xl px-3.5 py-2.5 text-xs font-mono text-emerald-300 flex items-center justify-between gap-2">
                    <span>✅ Day {res.dayNumber} cash reconciled in bank! Ready for Day {(saveData.dayNumber || res.dayNumber)}.</span>
                    <button
                      onClick={() => openPosOrBank('POS_KIOSK')}
                      className="px-2.5 py-1 rounded-lg bg-stone-900 border border-stone-700 text-sky-300 text-[11px] font-bold shrink-0 cursor-pointer"
                    >
                      POS / Bank
                    </button>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                  <button
                    onClick={() => setGameState((prev) => ({ ...prev, screen: 'MENU' }))}
                    className="flex-1 py-3 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold rounded-xl text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Main Menu</span>
                  </button>
                  <button
                    disabled={mustDeposit}
                    onClick={() => {
                      if (!mustDeposit && saveData.dayNumber === res.dayNumber) {
                        updateSave({ dayNumber: res.dayNumber + 1 });
                      }
                      handleStartShift(false);
                    }}
                    className={`flex-1 py-3 font-black font-['Bungee'] rounded-xl text-sm tracking-wider transition-colors flex items-center justify-center gap-2 ${
                      mustDeposit
                        ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        : 'bg-amber-400 hover:bg-amber-300 text-stone-950 cursor-pointer'
                    }`}
                  >
                    <span>{mustDeposit ? 'DEPOSIT CASH FIRST' : 'DRIVE NEXT TRIP'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </main>

      {/* 2D NIGERIAN BANKING HALL & OUTDOOR POS STAND */}
      <BankBuilding2D
        isOpen={isBankModalOpen}
        initialMode={bankModalMode}
        onClose={() => setIsBankModalOpen(false)}
        walletNaira={walletNaira}
        bankBalanceNaira={bankBalanceNaira}
        playerName={saveData.playerName || 'Captain'}
        onUpdateBalances={handleUpdateWalletAndBank}
      />

      {/* DRIVER SMARTPHONE MODAL */}
      <PhoneModal
        isOpen={isPhoneOpen}
        onClose={() => setIsPhoneOpen(false)}
        gameState={gameState}
        setGameState={setGameState}
        addFeedMessage={addFeedMessage}
        onOpenPosOrBank={openPosOrBank}
        onUpdateBalances={handleUpdateWalletAndBank}
        onStartShift={() => {
          setIsPhoneOpen(false);
          handleStartShift(false);
        }}
      />

      {/* DRIVER INVENTORY MODAL */}
      <InventoryModal
        isOpen={isInventoryOpen}
        onClose={() => setIsInventoryOpen(false)}
        gameState={gameState}
        setGameState={setGameState}
        addFeedMessage={addFeedMessage}
      />

      {/* CONDUCTOR HIRING MODAL */}
      {isConductorModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border-2 border-amber-400/60 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-lg text-amber-400 font-['Bungee']">HIRE LAGOS CONDUCTOR</h3>
                <p className="text-xs text-stone-400">
                  A conductor automatically collects fares when passengers board at each bus stop!
                </p>
              </div>
              <button
                onClick={() => setIsConductorModalOpen(false)}
                className="p-1 rounded-lg text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {CONDUCTOR_ROSTER.map((c) => {
                const isCurrent = gameState.conductor.hasConductor && gameState.conductor.id === c.id;
                return (
                  <div
                    key={c.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between ${
                      isCurrent ? 'bg-amber-400/10 border-amber-400' : 'bg-stone-950 border-stone-800'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm text-stone-100 flex items-center gap-2">
                        <span>{c.name}</span>
                        <span className="text-[10px] text-amber-400 font-mono">({c.nickname})</span>
                      </div>
                      <div className="text-[11px] text-stone-400 mt-0.5">{c.description}</div>
                    </div>

                    <button
                      onClick={() => handleHireConductor(c.id)}
                      className={`ml-3 px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 font-mono cursor-pointer ${
                        isCurrent
                          ? 'bg-emerald-500 text-stone-950 font-black'
                          : 'bg-amber-400 hover:bg-amber-300 text-stone-950 font-black'
                      }`}
                    >
                      {isCurrent ? 'ACTIVE' : `HIRE ₦${c.dailyFee.toLocaleString()}`}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-stone-800 flex justify-between items-center">
              <button
                onClick={() => handleHireConductor(null)}
                className="text-xs text-stone-400 hover:text-stone-200 underline font-mono cursor-pointer"
              >
                Drive Solo (Collect Fares Yourself with Key C)
              </button>
              <button
                onClick={() => setIsConductorModalOpen(false)}
                className="px-4 py-1.5 bg-stone-800 text-stone-300 text-xs font-bold rounded-lg hover:bg-stone-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}



      {/* CITY MAP */}
      <MainMap
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        walletNaira={walletNaira}
        onNavigateTo={(loc) => {
          if (loc.type === 'MARKET') {
            setIsKoloOpen(true);
          } else if (loc.type === 'GARAGE') {
            setMainMenuTab('SINGLE_PLAYER');
            setSinglePlayerSubView('GARAGE');
          }
          addFeedMessage(`📍 Selected ${loc.name}`);
        }}
      />

      {/* KOLO POT */}
      {isKoloOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-end justify-center p-3">
          <div className="w-full max-w-md bg-stone-900 border-2 border-amber-500/50 rounded-3xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-800">
              <h2 className="font-black text-amber-400 font-['Bungee']">🏺 KOLO SAVINGS POT</h2>
              <button
                onClick={() => setIsKoloOpen(false)}
                className="p-1.5 bg-stone-800 rounded-lg text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <KoloSystem
              walletNaira={walletNaira}
              hasKolo={saveData.hasKolo}
              koloBalanceNaira={saveData.koloBalanceNaira}
              onBuyKolo={() => updateSave({ hasKolo: true, walletNaira: walletNaira - 500 })}
              onDeposit={(amount) =>
                updateSave({ koloBalanceNaira: saveData.koloBalanceNaira + amount, walletNaira: walletNaira - amount })
              }
              onBreakKolo={() => {
                const collected = saveData.koloBalanceNaira;
                updateSave({ hasKolo: false, koloBalanceNaira: 0, walletNaira: walletNaira + collected });
                addFeedMessage(
                  `🔨 KOLO SMASHED! Collected ₦${collected.toLocaleString()}. Buy a new one from the market.`
                );
                setIsKoloOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* AJO SAVINGS */}
      {isAjoOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-end justify-center p-3">
          <div className="w-full max-w-md bg-stone-900 border-2 border-purple-500/50 rounded-3xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-800">
              <h2 className="font-black text-purple-400 font-['Bungee']">👩🏾‍🤝‍👨🏾 AJO CIRCLE</h2>
              <button
                onClick={() => setIsAjoOpen(false)}
                className="p-1.5 bg-stone-800 rounded-lg text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <AjoApp
              walletNaira={walletNaira}
              ajoBalanceNaira={saveData.ajoContributionsNaira}
              onContribute={(amount) =>
                updateSave({
                  ajoContributionsNaira: saveData.ajoContributionsNaira + amount,
                  walletNaira: walletNaira - amount,
                })
              }
              onCollect={(amount) => {
                updateSave({ ajoContributionsNaira: 0, walletNaira: walletNaira + amount });
                addFeedMessage(`💰 AJO COLLECTED: ₦${amount.toLocaleString()} received from your savings circle!`);
                setIsAjoOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
