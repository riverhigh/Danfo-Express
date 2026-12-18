import React, { useEffect, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
  Play,
  FolderOpen,
  Wrench,
  X,
  Download,
  Radio,
  ArrowRight,
  Award,
  Megaphone,
  Users,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { afrobeatRadio } from '../audio/afrobeatRadio';
import { BillboardAdminModal } from './BillboardAdminModal';
import { DrivingControlMode, GraphicsQualityPreset } from '../types/game';
import {
  GRAPHICS_QUALITY_EVENT,
  GRAPHICS_QUALITY_MENU_OPTIONS,
  getStoredGraphicsQuality,
  setStoredGraphicsQuality,
} from '../game/graphicsSettings';
import {
  DRIVING_CONTROL_EVENT,
  DRIVING_CONTROL_MENU_OPTIONS,
  getStoredDrivingControlMode,
  setStoredDrivingControlMode,
} from '../game/drivingControls';

interface StartMenuProps {
  isMuted: boolean;
  onToggleMute: () => void;
  hasSavedSlots: boolean;
  savedSlotsCount: number;
  graphicsQuality?: GraphicsQualityPreset;
  onChangeGraphicsQuality?: (preset: GraphicsQualityPreset) => void;
  drivingControlMode?: DrivingControlMode;
  onChangeDrivingControlMode?: (mode: DrivingControlMode) => void;
  onNewGame: () => void;
  onLoadGame: () => void;
  onCoopRace?: () => void;
  onOpenPwaInstall: () => void;
  onOpenDeveloperMode?: () => void;
}

interface ArcadePlaqueButtonProps {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
  widthClass: string;
  heightClass: string;
  textSizeClass: string;
  accentColor?: string;
}

const ArcadePlaqueButton: React.FC<ArcadePlaqueButtonProps> = ({
  label,
  onClick,
  icon,
  widthClass,
  heightClass,
  textSizeClass,
  accentColor = '#facc15',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative ${widthClass} ${heightClass} flex items-center justify-center transition-transform duration-150 ease-out hover:scale-[1.03] active:translate-y-1 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400/80 rounded-xl cursor-pointer select-none`}
    >
      {/* Sculpted Beveled Stone/Steel Plaque SVG Background */}
      <svg
        viewBox="0 0 320 84"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      >
        {/* Outer dark ink outline */}
        <polygon
          points="18,3 302,3 317,22 315,62 298,81 22,81 5,62 3,22"
          fill="#171514"
        />
        {/* Top-left chiseled bevel highlight */}
        <polygon
          points="20,6 300,6 313,23 302,32 22,32 8,23"
          fill="#78716c"
        />
        {/* Bottom-right chiseled bevel shadow */}
        <polygon
          points="8,61 22,52 298,52 312,61 296,78 24,78"
          fill="#332f2c"
        />
        {/* Side bevel facets */}
        <polygon points="7,24 22,32 22,52 8,60" fill="#57534e" />
        <polygon points="313,24 298,32 298,52 312,60" fill="#44403c" />
        {/* Inner stone plaque face */}
        <polygon
          points="24,14 296,14 305,26 304,58 294,70 26,70 16,58 15,26"
          fill="#4a4642"
          className="transition-colors duration-150 group-hover:fill-[#57524d]"
        />
        {/* Inner recessed groove highlight */}
        <polyline
          points="25,15 295,15 304,26"
          fill="none"
          stroke="#8a8279"
          strokeWidth="1.5"
          opacity="0.65"
        />
        {/* Subtle weathered crack marks matching hand-crafted arcade stone */}
        <path
          d="M 55 15 L 62 24 L 58 29 M 255 69 L 248 59 L 252 54 M 145 15 L 148 21"
          fill="none"
          stroke="#262321"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.7"
        />
        {/* Subtle hover accent rim */}
        <polygon
          points="18,3 302,3 317,22 315,62 298,81 22,81 5,62 3,22"
          fill="none"
          stroke={accentColor}
          strokeWidth="2.5"
          className="opacity-0 group-hover:opacity-90 transition-opacity duration-150"
        />
      </svg>

      {/* Button Foreground Content */}
      <span className="relative z-10 flex items-center justify-center gap-3 sm:gap-3.5 px-5 whitespace-nowrap shrink-0">
        {icon && <span className="shrink-0 flex items-center justify-center">{icon}</span>}
        <span
          className={`${textSizeClass} font-black font-['Bungee'] tracking-wider text-stone-100 group-hover:text-amber-300 transition-colors drop-shadow-[0_2px_0_rgba(12,10,9,0.95)]`}
        >
          {label}
        </span>
      </span>
    </button>
  );
};

export const StartMenu: React.FC<StartMenuProps> = ({
  isMuted,
  onToggleMute,
  hasSavedSlots,
  savedSlotsCount,
  graphicsQuality,
  onChangeGraphicsQuality,
  drivingControlMode,
  onChangeDrivingControlMode,
  onNewGame,
  onLoadGame,
  onCoopRace,
  onOpenPwaInstall,
  onOpenDeveloperMode,
}) => {
  const [logoTapCount, setLogoTapCount] = useState<number>(0);
  const [musicOn, setMusicOn] = useState<boolean>(() => afrobeatRadio.isRadioPlaying());
  const [radioStation, setRadioStation] = useState<'WAZOBIA_95' | 'EKO_FUJI' | 'HIGHLIFE'>(() =>
    afrobeatRadio.getStation()
  );
  const [localGraphicsQuality, setLocalGraphicsQuality] = useState<GraphicsQualityPreset>(() =>
    graphicsQuality || getStoredGraphicsQuality()
  );
  const [localDrivingMode, setLocalDrivingMode] = useState<DrivingControlMode>(() =>
    drivingControlMode || getStoredDrivingControlMode()
  );
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [showCreditsModal, setShowCreditsModal] = useState<boolean>(false);
  const [showBillboardAdmin, setShowBillboardAdmin] = useState<boolean>(false);

  useEffect(() => {
    if (graphicsQuality) {
      setLocalGraphicsQuality(graphicsQuality);
    }
  }, [graphicsQuality]);

  useEffect(() => {
    if (drivingControlMode) {
      setLocalDrivingMode(drivingControlMode);
    }
  }, [drivingControlMode]);

  useEffect(() => {
    const onQualityChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<GraphicsQualityPreset>).detail;
      if (detail) setLocalGraphicsQuality(detail);
    };
    const onControlChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<DrivingControlMode>).detail;
      if (detail) setLocalDrivingMode(detail);
    };
    window.addEventListener(GRAPHICS_QUALITY_EVENT, onQualityChanged);
    window.addEventListener(DRIVING_CONTROL_EVENT, onControlChanged);
    return () => {
      window.removeEventListener(GRAPHICS_QUALITY_EVENT, onQualityChanged);
      window.removeEventListener(DRIVING_CONTROL_EVENT, onControlChanged);
    };
  }, []);

  const activeGraphicsQuality = graphicsQuality || localGraphicsQuality;
  const activeGraphicsOption =
    GRAPHICS_QUALITY_MENU_OPTIONS.find((opt) => opt.id === activeGraphicsQuality) ||
    GRAPHICS_QUALITY_MENU_OPTIONS[1];
  const activeDrivingMode = drivingControlMode || localDrivingMode;

  const handleSelectGraphicsQuality = (preset: GraphicsQualityPreset) => {
    setLocalGraphicsQuality(preset);
    setStoredGraphicsQuality(preset);
    onChangeGraphicsQuality?.(preset);
  };

  const handleSelectDrivingMode = (mode: DrivingControlMode) => {
    setLocalDrivingMode(mode);
    setStoredDrivingControlMode(mode);
    onChangeDrivingControlMode?.(mode);
    soundEngine.playCoin();
  };

  const handleToggleMusic = () => {
    const next = afrobeatRadio.togglePlay();
    setMusicOn(next);
  };

  const handleStationChange = (station: 'WAZOBIA_95' | 'EKO_FUJI' | 'HIGHLIFE') => {
    afrobeatRadio.setStation(station);
    setRadioStation(station);
    if (afrobeatRadio.isRadioPlaying()) {
      afrobeatRadio.stop();
      afrobeatRadio.start();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden select-none flex flex-col justify-between font-['Plus_Jakarta_Sans',sans-serif]"
      style={{
        background: 'radial-gradient(ellipse at 50% 28%, #0e5866 0%, #073944 52%, #042229 100%)',
      }}
    >
      {/* Atmospheric Starry Lagos Dusk & Skyline SVG Backdrop */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="lagosRibbon" x1="0%" y1="50%" x2="100%" y2="30%">
            <stop offset="0%" stopColor="#0891b2" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#0e7490" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.72" />
          </linearGradient>
          <linearGradient id="skyHorizon" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#06313b" stopOpacity="0" />
            <stop offset="100%" stopColor="#021920" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Subtle scattered sky stars / city dusk dust */}
        {[
          [95, 82, 2.2, 0.7], [210, 140, 1.8, 0.45], [340, 64, 2.5, 0.6], [490, 128, 1.5, 0.5],
          [630, 52, 2, 0.65], [820, 74, 2.4, 0.75], [970, 118, 1.8, 0.5], [1120, 58, 2.6, 0.8],
          [1290, 96, 2, 0.65], [1360, 165, 2.2, 0.55], [140, 260, 1.6, 0.4], [285, 210, 2.1, 0.6],
          [420, 310, 1.5, 0.35], [1030, 240, 2.2, 0.55], [1220, 290, 1.8, 0.45], [1390, 380, 2.4, 0.5],
          [75, 440, 2, 0.45], [240, 510, 1.5, 0.35], [1150, 480, 2, 0.4], [1310, 560, 1.6, 0.35],
          [560, 185, 1.6, 0.4], [890, 195, 2.1, 0.6], [710, 245, 1.4, 0.3], [160, 620, 1.8, 0.35],
        ].map(([cx, cy, r, op], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill={i % 3 === 0 ? '#fde68a' : '#cffafe'}
            opacity={op}
          />
        ))}

        {/* Dynamic Curved Lagos Expressway / Lagoon Bridge Ribbon behind center buttons */}
        <path
          d="M -40 435 C 120 355, 245 380, 360 465 C 510 575, 690 545, 865 445 C 1020 355, 1165 325, 1480 410 L 1480 515 C 1180 430, 1045 450, 885 545 C 700 655, 480 660, 315 520 C 210 430, 95 430, -40 505 Z"
          fill="url(#lagosRibbon)"
        />
        <path
          d="M -20 468 C 125 395, 240 412, 345 492 C 500 605, 690 590, 875 492 C 1030 408, 1175 375, 1470 460"
          fill="none"
          stroke="#fef08a"
          strokeWidth="3"
          strokeDasharray="18 22"
          opacity="0.32"
        />

        {/* Top-Right Geometric Lagos Expressway Arrow Beacon (mirroring top-right reference motif) */}
        <g transform="translate(1250, 210) rotate(-14)">
          <polygon points="0,0 78,28 24,78" fill="#f59e0b" />
          <polygon points="0,0 78,28 34,36" fill="#fde047" />
          <polygon points="0,0 24,78 34,36" fill="#dc2626" />
        </g>

        {/* Distant Lagos Mainland & Third Mainland Bridge Skyline Silhouettes */}
        <path
          d="M 0 900 L 0 680 L 95 645 L 155 660 L 180 590 L 245 590 L 270 655 L 360 635 L 430 685 L 540 665 L 620 620 L 660 620 L 675 560 L 710 560 L 725 630 L 820 660 L 920 610 L 975 640 L 1060 580 L 1125 580 L 1145 645 L 1250 620 L 1350 655 L 1440 620 L 1440 900 Z"
          fill="#063039"
          opacity="0.72"
        />
        {/* Foreground Dark Horizon Ridge */}
        <path
          d="M 0 900 L 0 745 L 120 715 L 250 755 L 410 725 L 570 765 L 740 735 L 910 770 L 1090 730 L 1270 760 L 1440 720 L 1440 900 Z"
          fill="url(#skyHorizon)"
        />
      </svg>

      {/* Top Row: Top-Left Sound FX & Music Toggles (matching reference position) */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-4 sm:px-7 sm:pt-6">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            title={isMuted ? 'Unmute Sound FX' : 'Mute Sound FX'}
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer ${
              isMuted
                ? 'bg-stone-950/60 text-rose-400 border border-rose-500/40'
                : 'bg-stone-950/45 text-[#06242b] bg-teal-300/15 hover:bg-teal-300/25 border border-teal-200/20'
            }`}
          >
            {isMuted ? (
              <VolumeX className="w-6 h-6 text-rose-400 stroke-[2.5]" />
            ) : (
              <Volume2 className="w-6 h-6 text-amber-300 stroke-[2.5]" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleMusic}
            aria-label={musicOn ? 'Pause Afrobeat Music' : 'Play Afrobeat Music'}
            title={musicOn ? 'Afrobeat Radio: On' : 'Afrobeat Radio: Off'}
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer ${
              musicOn
                ? 'bg-amber-400/20 text-amber-300 border border-amber-400/50'
                : 'bg-stone-950/45 text-teal-100/70 hover:text-amber-300 border border-teal-200/20'
            }`}
          >
            <Music className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Center Column: Large Stylized Game Title + Stacked New / Load / Settings */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 pb-12 sm:pb-16">
        {/* Stylized Arcade Game Title (10 taps opens Developer/Admin Mode) */}
        <div
          onClick={() => {
            if (!onOpenDeveloperMode) return;
            const next = logoTapCount + 1;
            if (next >= 10) {
              setLogoTapCount(0);
              soundEngine.playUpgradeChime();
              onOpenDeveloperMode();
            } else {
              setLogoTapCount(next);
            }
          }}
          className="text-center mb-6 sm:mb-9 max-w-3xl cursor-pointer select-none"
        >
          <h1
            className="text-4xl sm:text-6xl md:text-7xl font-black font-['Bungee'] tracking-wider leading-none text-amber-400 uppercase"
            style={{
              textShadow:
                '0 5px 0 #1c1917, 0 9px 18px rgba(0, 0, 0, 0.75), -2px -2px 0 #1c1917, 2px -2px 0 #1c1917, -2px 2px 0 #1c1917, 2px 2px 0 #1c1917',
            }}
          >
            LAGOS EXPRESS
          </h1>
          <p className="mt-2.5 text-xs sm:text-sm font-mono font-bold tracking-widest text-teal-100/80 uppercase">
            Lagos Street Driving &amp; Survival
          </p>
        </div>

        {/* Center Stacked Buttons: New, Load, Settings */}
        <div className="flex flex-col items-center gap-3.5 sm:gap-4">
          <ArcadePlaqueButton
            label="New"
            onClick={() => {
              soundEngine.playHorn(false);
              onNewGame();
            }}
            widthClass="w-[258px] sm:w-[310px]"
            heightClass="h-[66px] sm:h-[76px]"
            textSizeClass="text-2xl sm:text-[28px]"
            accentColor="#facc15"
            icon={
              <Play className="w-6 h-6 sm:w-7 sm:h-7 text-rose-500 fill-rose-500 drop-shadow-[0_2px_0_rgba(0,0,0,0.85)]" />
            }
          />

          <ArcadePlaqueButton
            label="Load"
            onClick={() => {
              soundEngine.playDoorSlap();
              onLoadGame();
            }}
            widthClass="w-[228px] sm:w-[274px]"
            heightClass="h-[58px] sm:h-[66px]"
            textSizeClass="text-xl sm:text-2xl"
            accentColor="#38bdf8"
            icon={
              <FolderOpen className="w-5 h-5 sm:w-6 sm:h-6 text-sky-400 drop-shadow-[0_2px_0_rgba(0,0,0,0.85)]" />
            }
          />

          {onCoopRace && (
            <ArcadePlaqueButton
              label="Co-Op Race"
              onClick={() => {
                soundEngine.playHorn(false);
                onCoopRace();
              }}
              widthClass="w-[228px] sm:w-[274px]"
              heightClass="h-[56px] sm:h-[64px]"
              textSizeClass="text-lg sm:text-xl"
              accentColor="#34d399"
              icon={
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400 drop-shadow-[0_2px_0_rgba(0,0,0,0.85)]" />
              }
            />
          )}

          <ArcadePlaqueButton
            label="Settings"
            onClick={() => {
              soundEngine.playCoin();
              setShowSettingsModal(true);
            }}
            widthClass="w-[198px] sm:w-[240px]"
            heightClass="h-[54px] sm:h-[60px]"
            textSizeClass="text-lg sm:text-xl"
            accentColor="#fbbf24"
            icon={
              <Wrench className="w-5 h-5 sm:w-5 sm:h-5 text-amber-400 drop-shadow-[0_2px_0_rgba(0,0,0,0.85)]" />
            }
          />
        </div>

        {hasSavedSlots && (
          <p className="mt-4 text-xs font-mono text-teal-100/70">
            {savedSlotsCount} {savedSlotsCount === 1 ? 'saved career' : 'saved careers'} ready in Load
          </p>
        )}
      </div>

      {/* Bottom Row: Bottom-Left Credits Button + Bottom-Right Danfo Emblem */}
      <div className="relative z-20 flex items-end justify-between px-4 pb-4 sm:px-7 sm:pb-6 pointer-events-none">
        <div className="pointer-events-auto">
          <ArcadePlaqueButton
            label="Credits"
            onClick={() => {
              soundEngine.playCoin();
              setShowCreditsModal(true);
            }}
            widthClass="w-[144px] sm:w-[168px]"
            heightClass="h-[48px] sm:h-[54px]"
            textSizeClass="text-base sm:text-lg"
            accentColor="#34d399"
          />
        </div>

        {/* Stylized Lagos Yellow Danfo Emblem in Bottom-Right (balanced arcade corner visual) */}
        <div className="hidden sm:flex items-end gap-3 pointer-events-none">
          <svg
            viewBox="0 0 180 110"
            className="w-36 md:w-44 h-auto drop-shadow-[0_8px_16px_rgba(0,0,0,0.75)]"
            aria-hidden="true"
          >
            {/* Ground shadow */}
            <ellipse cx="90" cy="98" rx="74" ry="8" fill="#02141a" opacity="0.7" />
            {/* Roof rack */}
            <rect x="34" y="14" width="96" height="8" rx="3" fill="#292524" stroke="#0c0a09" strokeWidth="2.5" />
            {/* Main VW Danfo Yellow Body */}
            <path
              d="M 22 46 Q 24 22 46 22 L 136 22 Q 154 22 162 48 L 166 78 Q 166 86 156 86 L 24 86 Q 16 86 16 76 Z"
              fill="#facc15"
              stroke="#0c0a09"
              strokeWidth="4"
            />
            {/* Iconic Dual Black Danfo Stripes */}
            <rect x="18" y="56" width="146" height="7" fill="#111317" />
            <rect x="18" y="66" width="146" height="4" fill="#111317" />
            {/* Windows */}
            <rect x="28" y="30" width="28" height="20" rx="3" fill="#0f172a" stroke="#1c1917" strokeWidth="2.5" />
            <rect x="62" y="30" width="28" height="20" rx="3" fill="#0f172a" stroke="#1c1917" strokeWidth="2.5" />
            <rect x="96" y="30" width="28" height="20" rx="3" fill="#0f172a" stroke="#1c1917" strokeWidth="2.5" />
            <path d="M 130 30 L 146 30 Q 152 36 155 50 L 130 50 Z" fill="#38bdf8" opacity="0.85" stroke="#1c1917" strokeWidth="2.5" />
            {/* Headlight & Taillight */}
            <rect x="158" y="64" width="8" height="10" rx="2" fill="#fef08a" stroke="#0c0a09" strokeWidth="2" />
            <rect x="15" y="64" width="6" height="10" rx="2" fill="#ef4444" stroke="#0c0a09" strokeWidth="2" />
            {/* Wheels */}
            <circle cx="48" cy="86" r="14" fill="#1c1917" stroke="#09090b" strokeWidth="3" />
            <circle cx="48" cy="86" r="6" fill="#d6d3d1" />
            <circle cx="134" cy="86" r="14" fill="#1c1917" stroke="#09090b" strokeWidth="3" />
            <circle cx="134" cy="86" r="6" fill="#d6d3d1" />
          </svg>
        </div>
      </div>

      {/* CREDITS MODAL */}
      {showCreditsModal && (
        <div
          className="fixed inset-0 z-[70] bg-stone-950/92 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="credits-modal-title"
        >
          <div className="w-full max-w-md bg-stone-900 border-2 border-amber-400/70 rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-amber-400 shrink-0" />
                <h2
                  id="credits-modal-title"
                  className="text-xl font-black font-['Bungee'] text-amber-400 tracking-wide"
                >
                  CREDITS
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCreditsModal(false)}
                aria-label="Close Credits"
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-center py-2">
              <div className="space-y-1">
                <div className="text-xs font-mono text-stone-400">Game Developed By</div>
                <div className="text-lg sm:text-xl font-black font-['Bungee'] text-white tracking-wide leading-snug">
                  Web Tab Global Technology Ltd
                </div>
              </div>

              <div className="h-px bg-stone-800 w-3/4 mx-auto" />

              <div className="space-y-1.5 text-xs sm:text-sm text-stone-300">
                <p className="font-bold text-amber-300">Lagos Express</p>
                <p className="text-stone-400">
                  Lagos 3D Commercial Driving, Conductor Management &amp; Street Survival Simulator
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowCreditsModal(false)}
              className="w-full min-h-[46px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-sm cursor-pointer transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* START MENU SETTINGS MODAL */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-[70] bg-stone-950/92 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="start-settings-title"
        >
          <div className="w-full max-w-md bg-stone-900 border-2 border-stone-700 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5 my-auto">
            <div className="flex items-center justify-between gap-3 border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2.5">
                <Wrench className="w-5 h-5 text-amber-400 shrink-0" />
                <h2
                  id="start-settings-title"
                  className="text-xl font-black font-['Bungee'] text-amber-400 tracking-wide"
                >
                  SETTINGS
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                aria-label="Close Settings"
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Graphics Quality & FPS */}
              <div className="space-y-2.5 pb-3 border-b border-stone-800">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-white">Graphics Quality &amp; FPS</div>
                    <div className="text-xs text-stone-400">
                      Lower quality prevents lag &amp; crashes on low-memory devices
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[11px] font-mono font-black shrink-0 whitespace-nowrap">
                    {activeGraphicsOption.badgeText}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {GRAPHICS_QUALITY_MENU_OPTIONS.map((opt) => {
                    const isSelected = activeGraphicsQuality === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectGraphicsQuality(opt.id)}
                        aria-pressed={isSelected}
                        className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-400/15 border-amber-400 text-white shadow'
                            : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className={`text-xs font-black font-mono ${isSelected ? 'text-amber-300' : 'text-white'}`}>
                            {opt.tierLabel}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-emerald-400 shrink-0">
                            {opt.fpsLabel}
                          </span>
                        </div>
                        <div className="text-[10px] text-stone-400 mt-0.5 leading-snug line-clamp-2">
                          {opt.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Steering Control Mode */}
              <div className="space-y-2.5 pb-3 border-b border-stone-800">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-white">Steering Mode</div>
                    <div className="text-xs text-stone-400">
                      Choose tight touch Steering Wheel or Left/Right Buttons
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[11px] font-mono font-black shrink-0 whitespace-nowrap">
                    {activeDrivingMode === 'STEERING_WHEEL' ? 'Wheel' : 'Buttons'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {DRIVING_CONTROL_MENU_OPTIONS.map((opt) => {
                    const isSelected = activeDrivingMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectDrivingMode(opt.id)}
                        aria-pressed={isSelected}
                        className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-400/15 border-emerald-400 text-white shadow'
                            : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
                        }`}
                      >
                        <div className={`text-xs font-black font-mono ${isSelected ? 'text-emerald-300' : 'text-white'}`}>
                          {opt.label}
                        </div>
                        <div className="text-[10px] text-stone-400 mt-0.5 leading-snug line-clamp-2">
                          {opt.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sound Effects */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-800">
                <div>
                  <div className="text-sm font-bold text-white">Sound Effects</div>
                  <div className="text-xs text-stone-400">Engine, Danfo air horn &amp; street SFX</div>
                </div>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`min-h-[42px] px-4 rounded-xl font-mono text-xs font-black cursor-pointer shrink-0 whitespace-nowrap ${
                    isMuted ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-stone-950'
                  }`}
                >
                  {isMuted ? 'Muted' : 'Active'}
                </button>
              </div>

              {/* Afrobeat Radio Music */}
              <div className="space-y-2.5 pb-3 border-b border-stone-800">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-white">Afrobeat Radio Music</div>
                    <div className="text-xs text-stone-400">Synthesized Lagos street radio</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleMusic}
                    className={`min-h-[42px] px-4 rounded-xl font-mono text-xs font-black cursor-pointer shrink-0 whitespace-nowrap ${
                      musicOn ? 'bg-amber-400 text-stone-950' : 'bg-stone-800 text-stone-200 hover:bg-stone-700'
                    }`}
                  >
                    {musicOn ? 'Playing' : 'Off'}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'WAZOBIA_95' as const, label: 'Wazobia 95' },
                    { id: 'EKO_FUJI' as const, label: 'Eko Fuji' },
                    { id: 'HIGHLIFE' as const, label: 'Highlife' },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleStationChange(st.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-mono font-bold border transition-colors cursor-pointer whitespace-nowrap truncate ${
                        radioStation === st.id
                          ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                          : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
                      }`}
                    >
                      <Radio className="w-3 h-3 inline mr-1" />
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Test Horn Audio */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-800">
                <div>
                  <div className="text-sm font-bold text-white">Test Danfo Horn</div>
                  <div className="text-xs text-stone-400">Preview dual-tone Lagos air horn</div>
                </div>
                <button
                  type="button"
                  onClick={() => soundEngine.playHorn(false)}
                  className="min-h-[42px] px-4 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-amber-300 font-mono text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Honk Horn
                </button>
              </div>

              {/* Install Web App */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-800">
                <div>
                  <div className="text-sm font-bold text-white">Install App</div>
                  <div className="text-xs text-stone-400">Offline Android &amp; iOS home screen</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    onOpenPwaInstall();
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-mono text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Install</span>
                </button>
              </div>

              {/* Career Save Slots */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-white">Saved Careers</div>
                  <div className="text-xs text-stone-400">View, load, or clear save slots</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    onLoadGame();
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-sky-300 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <span>Open Load</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Admin Billboard & Toll Gate Ads */}
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-stone-800">
                <div>
                  <div className="text-sm font-bold text-white">Admin · Toll Gate &amp; Billboard Ads</div>
                  <div className="text-xs text-stone-400">Set custom ad images for Lekki Toll Gate Pillar</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    setShowBillboardAdmin(true);
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/50 text-fuchsia-200 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>Admin Ads</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSettingsModal(false)}
              className="w-full min-h-[46px] rounded-2xl bg-stone-800 hover:bg-stone-700 text-white font-black font-['Bungee'] text-sm cursor-pointer transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {showBillboardAdmin && (
        <BillboardAdminModal
          isOpen={showBillboardAdmin}
          onClose={() => setShowBillboardAdmin(false)}
        />
      )}
    </div>
  );
};
