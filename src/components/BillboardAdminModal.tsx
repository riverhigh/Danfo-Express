import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Upload,
  Link2,
  RotateCcw,
  Sparkles,
  Lightbulb,
  Image as ImageIcon,
  Check,
  ArrowUp,
  ArrowDown,
  Bus,
  MapPin,
} from 'lucide-react';
import {
  BillboardAd,
  getCustomBillboards,
  saveCustomBillboards,
  getTollGateBillboards,
  saveTollGateBillboards,
  getBridgeWaterBillboards,
  saveBridgeWaterBillboards,
  getBrtBillboards,
  saveBrtBillboards,
  getBusStopBillboards,
  saveBusStopBillboards,
  resetAllBillboardsToDefault,
  saveAdImageToIdb,
  resolveBillboardImageSrc,
  getAdProxiedImageSrc,
  normalizeAdUrl,
  subscribeBillboardCacheReady,
} from '../game/billboards';

interface BillboardAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSavedNotice?: (msg: string) => void;
}

const ACCENT_PRESETS = ['#facc15', '#f472b6', '#38bdf8', '#4ade80', '#fb923c', '#a855f7'];
const BG_PRESETS = ['#4c1d95', '#0f172a', '#14532d', '#7c2d12', '#1e3a8a', '#991b1b'];

const FRAME_SPEC_BY_TAB: Record<
  'TOLL_GATE' | 'BRIDGE_WATER' | 'HIGHWAY' | 'BRT' | 'BUS_STOP',
  {
    recommendedPx: string;
    aspectLabel: string;
    worldSize: string;
    aspectRatioCss: string;
    note: string;
  }
> = {
  TOLL_GATE: {
    recommendedPx: '1024 × 720 px',
    aspectLabel: '16:11 Landscape (~1.42:1)',
    worldSize: '27m × 16m Gantry',
    aspectRatioCss: '1024 / 720',
    note: 'Best for horizontal toll plaza skyline visuals & wide logos.',
  },
  BRIDGE_WATER: {
    recommendedPx: '1024 × 720 px',
    aspectLabel: '16:11 Landscape (~1.42:1)',
    worldSize: '24m × 15m Lagoon Pillar',
    aspectRatioCss: '1024 / 720',
    note: 'Displayed on 30 Third Mainland Lagoon water pillars (both sides).',
  },
  HIGHWAY: {
    recommendedPx: '1024 × 720 px',
    aspectLabel: '16:11 Landscape (~1.42:1)',
    worldSize: '26.5m × 15.4m Overhead',
    aspectRatioCss: '1024 / 720',
    note: 'Illuminated highway gantry boards visible down the expressway.',
  },
  BRT: {
    recommendedPx: '1536 × 256 px',
    aspectLabel: '6:1 Ultra-Wide Coach Wrap',
    worldSize: '10.6m × 1.75m Side (Rear 1024 × 680 px)',
    aspectRatioCss: '1536 / 320',
    note: 'Ultra-wide horizontal coach banner recommended for crisp BRT sides.',
  },
  BUS_STOP: {
    recommendedPx: '1024 × 880 px',
    aspectLabel: '7:6 Near-Square Mupi (~1.16:1)',
    worldSize: '1.5m × 1.3m Shelter Panel',
    aspectRatioCss: '1024 / 880',
    note: 'Near-square backlit shelter posters at bus stops.',
  },
};

/**
 * Resizes uploaded images onto a compact canvas (max 1024x512 JPEG)
 * so custom ad uploads fit cleanly inside browser localStorage and look crisp on 3D billboards.
 */
function resizeImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('Empty image data.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxW = 1024;
        const maxH = 768;
        const ratio = Math.min(1, maxW / Math.max(1, img.width), maxH / Math.max(1, img.height));
        const w = Math.max(64, Math.round(img.width * ratio));
        const h = Math.max(64, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch {
          resolve(src);
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export const BillboardAdminModal: React.FC<BillboardAdminModalProps> = ({
  isOpen,
  onClose,
  onSavedNotice,
}) => {
  const [activeTab, setActiveTab] = useState<'TOLL_GATE' | 'BRIDGE_WATER' | 'HIGHWAY' | 'BRT' | 'BUS_STOP'>('TOLL_GATE');
  const [tollAds, setTollAds] = useState<BillboardAd[]>(() => getTollGateBillboards());
  const [bridgeWaterAds, setBridgeWaterAds] = useState<BillboardAd[]>(() => getBridgeWaterBillboards());
  const [highwayAds, setHighwayAds] = useState<BillboardAd[]>(() => getCustomBillboards());
  const [brtAds, setBrtAds] = useState<BillboardAd[]>(() => getBrtBillboards());
  const [busStopAds, setBusStopAds] = useState<BillboardAd[]>(() => getBusStopBillboards());
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [, setCacheVersion] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [previewUseProxy, setPreviewUseProxy] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setTollAds(getTollGateBillboards());
      setBridgeWaterAds(getBridgeWaterBillboards());
      setHighwayAds(getCustomBillboards());
      setBrtAds(getBrtBillboards());
      setBusStopAds(getBusStopBillboards());
      setPreviewUseProxy(false);
    }
  }, [isOpen]);

  useEffect(() => {
    return subscribeBillboardCacheReady(() => {
      setCacheVersion((v) => v + 1);
      setTollAds(getTollGateBillboards());
      setBridgeWaterAds(getBridgeWaterBillboards());
      setHighwayAds(getCustomBillboards());
      setBrtAds(getBrtBillboards());
      setBusStopAds(getBusStopBillboards());
    });
  }, []);

  if (!isOpen) return null;

  const activeList =
    activeTab === 'TOLL_GATE'
      ? tollAds
      : activeTab === 'BRIDGE_WATER'
      ? bridgeWaterAds
      : activeTab === 'BRT'
      ? brtAds
      : activeTab === 'BUS_STOP'
      ? busStopAds
      : highwayAds;
  const currentFrameSpec = FRAME_SPEC_BY_TAB[activeTab];
  const safeIdx = Math.min(selectedIdx, Math.max(0, activeList.length - 1));
  const currentAd = activeList[safeIdx] || null;
  const currentResolvedImage =
    (previewUseProxy
      ? getAdProxiedImageSrc(currentAd?.imageUrl)
      : resolveBillboardImageSrc(currentAd?.imageUrl)) ||
    currentAd?.imageUrl ||
    '';

  const setActiveList = (updater: (prev: BillboardAd[]) => BillboardAd[]) => {
    if (activeTab === 'TOLL_GATE') {
      setTollAds((prev) => updater(prev));
    } else if (activeTab === 'BRIDGE_WATER') {
      setBridgeWaterAds((prev) => updater(prev));
    } else if (activeTab === 'BRT') {
      setBrtAds((prev) => updater(prev));
    } else if (activeTab === 'BUS_STOP') {
      setBusStopAds((prev) => updater(prev));
    } else {
      setHighwayAds((prev) => updater(prev));
    }
  };

  const updateCurrentAd = (patch: Partial<BillboardAd>) => {
    if (!currentAd) return;
    setActiveList((prev) => prev.map((item, i) => (i === safeIdx ? { ...item, ...patch } : item)));
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !currentAd) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      const idbRef = await saveAdImageToIdb(`${currentAd.id}-${Date.now()}`, dataUrl);
      updateCurrentAd({ imageUrl: idbRef });
      setStatusMsg('Image saved! Click Save & Apply to push live to Billboards & BRT Buses!');
    } catch {
      setStatusMsg('Could not process that image file. Try a PNG or JPG.');
    }
  };

  const handleAddSlide = () => {
    const newAd: BillboardAd =
      activeTab === 'TOLL_GATE'
        ? {
            id: `toll-ad-${Date.now()}`,
            slot: 'TOLL_GATE',
            brandName: 'NEW TOLL PLAZA AD',
            tagline: 'Custom illuminated ad at Lekki Toll Gate Pillar',
            bgColor: '#1e3a8a',
            textColor: '#ffffff',
            accentColor: '#facc15',
            distanceMarkerMeters: 7350,
            showLights: true,
          }
        : activeTab === 'BRIDGE_WATER'
        ? {
            id: `bw-ad-${Date.now()}`,
            slot: 'BRIDGE_WATER',
            brandName: 'MY LAGOS BRAND',
            tagline: '3rd Mainland Lagoon Water Pillar Billboard',
            bgColor: '#0f172a',
            textColor: '#ffffff',
            accentColor: '#38bdf8',
            distanceMarkerMeters: Math.min(5410, 2235 + bridgeWaterAds.length * 105),
            showLights: true,
          }
        : activeTab === 'BRT'
        ? {
            id: `brt-ad-${Date.now()}`,
            slot: 'BRT',
            brandName: 'NEW BRT COACH AD',
            tagline: 'Displayed across all BRT Bus side & rear ad panels',
            bgColor: '#0369a1',
            textColor: '#ffffff',
            accentColor: '#facc15',
            distanceMarkerMeters: 0,
            showLights: true,
          }
        : activeTab === 'BUS_STOP'
        ? {
            id: `busstop-ad-${Date.now()}`,
            slot: 'BUS_STOP',
            brandName: 'NEW BUS STOP AD',
            tagline: 'Illuminated backlit Mupi display at all Lagos Bus Stops',
            bgColor: '#14532d',
            textColor: '#ffffff',
            accentColor: '#4ade80',
            distanceMarkerMeters: 0,
            showLights: true,
          }
        : {
            id: `hw-ad-${Date.now()}`,
            slot: 'HIGHWAY',
            brandName: 'LAGOS BRAND SPOTLIGHT',
            tagline: 'Expressway Overhead LED Gantry',
            bgColor: '#14532d',
            textColor: '#ffffff',
            accentColor: '#4ade80',
            distanceMarkerMeters: 1500,
          };
    const nextIdx = activeList.length;
    setActiveList((prev) => [...prev, newAd]);
    setSelectedIdx(nextIdx);
  };

  const handleDeleteSlide = (idx: number) => {
    if (activeList.length <= 1) {
      setStatusMsg('Keep at least 1 ad slide in this slot.');
      return;
    }
    setActiveList((prev) => prev.filter((_, i) => i !== idx));
    setSelectedIdx(Math.max(0, idx - 1));
  };

  const handleMoveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= activeList.length) return;
    setActiveList((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
    setSelectedIdx(target);
  };

  const handleSaveAll = () => {
    const norm = (list: BillboardAd[]) =>
      list.map((ad) => (ad.imageUrl ? { ...ad, imageUrl: normalizeAdUrl(ad.imageUrl) } : ad));
    const nToll = norm(tollAds);
    const nBridge = norm(bridgeWaterAds);
    const nHighway = norm(highwayAds);
    const nBrt = norm(brtAds);
    const nBusStop = norm(busStopAds);
    setTollAds(nToll);
    setBridgeWaterAds(nBridge);
    setHighwayAds(nHighway);
    setBrtAds(nBrt);
    setBusStopAds(nBusStop);
    saveTollGateBillboards(nToll);
    saveBridgeWaterBillboards(nBridge);
    saveCustomBillboards(nHighway);
    saveBrtBillboards(nBrt);
    saveBusStopBillboards(nBusStop);
    const msg =
      'My Ads saved! Toll Gate, 30 Lagoon Pillars, Highway Gantries, BRT Buses & Bus Stop Shelters updated live.';
    setStatusMsg(msg);
    onSavedNotice?.(msg);
  };

  const handleResetDefaults = () => {
    resetAllBillboardsToDefault();
    setTollAds(getTollGateBillboards());
    setBridgeWaterAds(getBridgeWaterBillboards());
    setHighwayAds(getCustomBillboards());
    setBrtAds(getBrtBillboards());
    setBusStopAds(getBusStopBillboards());
    setSelectedIdx(0);
    setStatusMsg('Reset Toll Gate, 3MB Lagoon, Highway, BRT Bus & Bus Stop billboards to Lagos Express defaults.');
    onSavedNotice?.('Billboards reset to defaults.');
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[130] bg-stone-950/95 flex items-center justify-center p-3 sm:p-4 pointer-events-auto"
    >
      <div className="w-full max-w-2xl bg-stone-900 border-2 border-amber-400/70 rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col max-h-[92vh] space-y-3.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/50 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                My Ads App · Lagos Billboard Studio
              </div>
              <h2 className="text-base sm:text-lg font-black font-['Bungee'] text-white truncate">
                Place Ads on Billboards
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white cursor-pointer shrink-0"
            aria-label="Close My Ads"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Slot Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('TOLL_GATE');
              setSelectedIdx(0);
              setStatusMsg(null);
            }}
            className={`px-2 py-2 rounded-2xl border text-left transition cursor-pointer ${
              activeTab === 'TOLL_GATE'
                ? 'bg-fuchsia-500/20 border-fuchsia-400 text-white'
                : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
            }`}
          >
            <div className="text-[11px] font-black flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
              <span className="truncate">Toll Gate</span>
            </div>
            <div className="text-[9px] font-mono text-stone-400 mt-0.5 truncate">
              Plazas ({tollAds.length})
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('BRIDGE_WATER');
              setSelectedIdx(0);
              setStatusMsg(null);
            }}
            className={`px-2 py-2 rounded-2xl border text-left transition cursor-pointer ${
              activeTab === 'BRIDGE_WATER'
                ? 'bg-sky-500/20 border-sky-400 text-white'
                : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
            }`}
          >
            <div className="text-[11px] font-black flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span className="truncate">3MB Lagoon</span>
            </div>
            <div className="text-[9px] font-mono text-stone-400 mt-0.5 truncate">
              30 Pillars ({bridgeWaterAds.length})
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('HIGHWAY');
              setSelectedIdx(0);
              setStatusMsg(null);
            }}
            className={`px-2 py-2 rounded-2xl border text-left transition cursor-pointer ${
              activeTab === 'HIGHWAY'
                ? 'bg-amber-400/20 border-amber-400 text-white'
                : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
            }`}
          >
            <div className="text-[11px] font-black flex items-center gap-1">
              <ImageIcon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="truncate">Highway</span>
            </div>
            <div className="text-[9px] font-mono text-stone-400 mt-0.5 truncate">
              Gantries ({highwayAds.length})
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('BRT');
              setSelectedIdx(0);
              setStatusMsg(null);
            }}
            className={`px-2 py-2 rounded-2xl border text-left transition cursor-pointer ${
              activeTab === 'BRT'
                ? 'bg-cyan-500/20 border-cyan-400 text-white'
                : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
            }`}
          >
            <div className="text-[11px] font-black flex items-center gap-1">
              <Bus className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              <span className="truncate">BRT Buses</span>
            </div>
            <div className="text-[9px] font-mono text-stone-400 mt-0.5 truncate">
              Coach Panels ({brtAds.length})
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('BUS_STOP');
              setSelectedIdx(0);
              setStatusMsg(null);
            }}
            className={`px-2 py-2 rounded-2xl border text-left transition cursor-pointer col-span-2 sm:col-span-1 ${
              activeTab === 'BUS_STOP'
                ? 'bg-emerald-500/20 border-emerald-400 text-white'
                : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
            }`}
          >
            <div className="text-[11px] font-black flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span className="truncate">Bus Stops</span>
            </div>
            <div className="text-[9px] font-mono text-stone-400 mt-0.5 truncate">
              Shelters ({busStopAds.length})
            </div>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 sm:grid-cols-12 gap-3 pr-0.5">
          {/* Slide selector */}
          <div className="sm:col-span-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                Ad Slides
              </span>
              <button
                type="button"
                onClick={handleAddSlide}
                className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add</span>
              </button>
            </div>

            <div className="space-y-1.5">
              {activeList.map((ad, idx) => (
                <div
                  key={ad.id}
                  onClick={() => setSelectedIdx(idx)}
                  className={`p-2 rounded-xl border cursor-pointer transition flex items-center justify-between gap-1.5 ${
                    idx === safeIdx
                      ? 'bg-stone-800 border-amber-400 text-white'
                      : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold truncate">
                      {idx + 1}. {ad.brandName || 'Untitled Ad'}
                    </div>
                    <div className="text-[10px] font-mono text-stone-400 truncate">
                      {ad.imageUrl ? '🖼 Custom Image Set' : '🔤 Text Banner'}
                      {activeTab === 'HIGHWAY' ? ` · ${ad.distanceMarkerMeters}m` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveSlide(idx, -1);
                      }}
                      className="p-1 text-stone-400 hover:text-white"
                      title="Move up"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveSlide(idx, 1);
                      }}
                      className="p-1 text-stone-400 hover:text-white"
                      title="Move down"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSlide(idx);
                      }}
                      className="p-1 text-rose-400 hover:text-rose-300"
                      title="Remove slide"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editor & Live Preview */}
          {currentAd && (
            <div className="sm:col-span-8 space-y-3 bg-stone-950 border border-stone-800 rounded-2xl p-3">
              {/* Recommended Frame Size Guide */}
              <div className="px-3 py-2 rounded-xl bg-stone-900 border border-amber-400/35 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono font-black text-amber-300 uppercase">
                    Recommended Frame Size: {currentFrameSpec.recommendedPx}
                  </div>
                  <div className="text-[10px] text-stone-400 truncate">
                    {currentFrameSpec.aspectLabel} · {currentFrameSpec.worldSize}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-amber-400/15 border border-amber-400/40 text-[10px] font-mono font-bold text-amber-200 shrink-0">
                  {currentFrameSpec.recommendedPx}
                </span>
              </div>

              {/* Live LED Board Preview */}
              <div
                className="relative w-full max-h-52 rounded-xl overflow-hidden flex flex-col justify-between p-2 border-2 shadow-inner"
                style={{
                  aspectRatio: currentFrameSpec.aspectRatioCss,
                  background: `linear-gradient(135deg, ${currentAd.bgColor || '#1e1b4b'}, #09090b)`,
                  borderColor: currentAd.accentColor || '#facc15',
                  boxShadow:
                    activeTab === 'TOLL_GATE' && currentAd.showLights !== false
                      ? `0 0 22px ${currentAd.accentColor || '#facc15'}55`
                      : undefined,
                }}
              >
                {currentAd.imageUrl ? (
                  <div className="flex flex-col w-full h-full gap-1.5">
                    <div className="relative flex-1 min-h-0 flex items-center justify-center rounded-lg overflow-hidden bg-black/40">
                      <img
                        src={currentResolvedImage}
                        alt={currentAd.brandName}
                        onError={() => {
                          if (!previewUseProxy) {
                            setPreviewUseProxy(true);
                          }
                        }}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    {currentAd.brandName?.trim() && (
                      <div className="shrink-0 bg-stone-950/90 px-2.5 py-1 rounded-lg border border-white/10">
                        <div
                          className="text-xs font-black font-['Bungee'] truncate"
                          style={{ color: currentAd.accentColor || '#facc15' }}
                        >
                          {currentAd.brandName}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <span
                      className="inline-block self-start px-2 py-0.5 rounded text-[9px] font-black font-mono text-stone-950"
                      style={{ backgroundColor: currentAd.accentColor || '#facc15' }}
                    >
                      {activeTab === 'TOLL_GATE'
                        ? 'LEKKI TOLL LED PILLAR'
                        : activeTab === 'BRIDGE_WATER'
                        ? '3MB LAGOON BILLBOARD'
                        : activeTab === 'BRT'
                        ? 'LAGOS BRT LIVE WRAP'
                        : activeTab === 'BUS_STOP'
                        ? 'BUS STOP SHELTER MUPI'
                        : 'HIGHWAY LED GANTRY'}
                    </span>
                    <div>
                      <div className="text-sm font-black font-['Bungee'] text-white truncate">
                        {currentAd.brandName || 'ADVERTISE HERE'}
                      </div>
                      <div
                        className="text-[11px] font-semibold truncate"
                        style={{ color: currentAd.accentColor || '#facc15' }}
                      >
                        {currentAd.tagline || 'Upload image or paste URL below'}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Image Upload & URL */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleUploadImage}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image ({currentFrameSpec.recommendedPx})</span>
                  </button>
                  {currentAd.imageUrl && (
                    <button
                      type="button"
                      onClick={() => updateCurrentAd({ imageUrl: '' })}
                      className="py-2 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-rose-300 text-xs font-bold cursor-pointer"
                    >
                      Clear Image
                    </button>
                  )}
                </div>

                <div>
                  <label className="text-[10px] font-mono text-stone-400 uppercase flex items-center gap-1 mb-1">
                    <Link2 className="w-3 h-3" />
                    <span>Or Image / Website Link (https://...)</span>
                  </label>
                  <input
                    type="text"
                    value={
                      currentAd.imageUrl?.startsWith('data:') || currentAd.imageUrl?.startsWith('idb:')
                        ? ''
                        : currentAd.imageUrl || ''
                    }
                    placeholder={
                      currentAd.imageUrl?.startsWith('data:') || currentAd.imageUrl?.startsWith('idb:')
                        ? 'Uploaded local image active (paste link to replace)'
                        : 'https://example.com/banner.jpg or website URL'
                    }
                    onChange={(e) => {
                      setPreviewUseProxy(false);
                      updateCurrentAd({ imageUrl: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Brand / Caption & Tagline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-mono text-stone-400 uppercase block mb-1">
                    Headline / Overlay Caption
                  </label>
                  <input
                    type="text"
                    value={currentAd.brandName}
                    onChange={(e) => updateCurrentAd({ brandName: e.target.value })}
                    placeholder="e.g. CLUB MUILOX VIP"
                    className="w-full px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-stone-400 uppercase block mb-1">
                    {activeTab === 'HIGHWAY' ? 'Highway Position (meters)' : 'Sub-Tagline'}
                  </label>
                  {activeTab === 'HIGHWAY' ? (
                    <input
                      type="number"
                      min={80}
                      max={5200}
                      value={currentAd.distanceMarkerMeters}
                      onChange={(e) =>
                        updateCurrentAd({
                          distanceMarkerMeters: Math.max(80, Number(e.target.value) || 450),
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  ) : (
                    <input
                      type="text"
                      value={currentAd.tagline}
                      onChange={(e) => updateCurrentAd({ tagline: e.target.value })}
                      placeholder="Subtitle text"
                      className="w-full px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  )}
                </div>
              </div>

              {/* Colors & Illumination */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-stone-400">Frame Light:</span>
                  {ACCENT_PRESETS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => updateCurrentAd({ accentColor: col })}
                      className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                        currentAd.accentColor === col ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-stone-400">BG:</span>
                  {BG_PRESETS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => updateCurrentAd({ bgColor: col })}
                      className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                        currentAd.bgColor === col ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>
                {activeTab === 'TOLL_GATE' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrentAd({ showLights: currentAd.showLights === false })
                    }
                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold cursor-pointer ${
                      currentAd.showLights !== false
                        ? 'bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-200'
                        : 'bg-stone-900 border-stone-700 text-stone-400'
                    }`}
                  >
                    {currentAd.showLights !== false ? '💡 LED Floodlights ON' : '💡 Lights OFF'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {statusMsg && (
          <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-300 font-semibold shrink-0">
            {statusMsg}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-800 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black font-['Bungee'] text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save &amp; Apply</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
