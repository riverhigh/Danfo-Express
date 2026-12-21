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
  Building2,
  Clock,
} from 'lucide-react';
import {
  BillboardAd,
  AD_CAMPAIGN_DURATION_DAYS,
  DEFAULT_MALL_NETWORK_ADS,
  getMallNetworkBillboards,
  saveMallNetworkBillboards,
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
  getLampBannerBillboards,
  saveLampBannerBillboards,
  resetAllBillboardsToDefault,
  storeSessionAdImage,
  resolveBillboardImageSrc,
  getAdProxiedImageSrc,
  normalizeAdUrl,
  getAdRemainingDays,
  isNonPersistentImageRef,
  subscribeBillboardCacheReady,
} from '../game/billboards';
import { DATA_BURN_RATES_MB } from '../game/digitalEcosystem';
import { NoDataPromptBanner } from './PhoneEcosystemApps';

type BillboardTab =
  | 'MALL_NETWORK'
  | 'TOLL_GATE'
  | 'BRIDGE_WATER'
  | 'HIGHWAY'
  | 'BRT'
  | 'BUS_STOP'
  | 'LAMP_BANNER';

interface BillboardAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSavedNotice?: (msg: string) => void;
  currentDayNumber?: number;
  hasInternet?: boolean;
  onConsumeOnlineData?: (mb: number) => { ok: boolean; error?: string };
  onOpenDataTopUp?: () => void;
}

const ACCENT_PRESETS = ['#a855f7', '#facc15', '#f472b6', '#38bdf8', '#4ade80', '#fb923c'];
const BG_PRESETS = ['#111317', '#4c1d95', '#0f172a', '#14532d', '#7c2d12', '#1e3a8a'];

const FRAME_SPEC_BY_TAB: Record<
  BillboardTab,
  {
    recommendedPx: string;
    aspectLabel: string;
    worldSize: string;
    aspectRatioCss: string;
    note: string;
  }
> = {
  MALL_NETWORK: {
    recommendedPx: '2048 × 512 px',
    aspectLabel: '4:1 Panoramic Mega LED',
    worldSize: '44m × 7.5m + All 8 City Malls',
    aspectRatioCss: '2048 / 512',
    note: 'Drives Purple Maryland Mall Mega LED AND Ikeja, Palms, ShopRite, Circle & Novare Malls.',
  },
  TOLL_GATE: {
    recommendedPx: '2048 × 1440 px',
    aspectLabel: '16:11 Landscape (~1.42:1)',
    worldSize: '27m × 16m Gantry',
    aspectRatioCss: '1024 / 720',
    note: 'Best for crisp horizontal toll plaza skyline visuals & wide logos.',
  },
  BRIDGE_WATER: {
    recommendedPx: '1536 × 1080 px',
    aspectLabel: '16:11 Landscape (~1.42:1)',
    worldSize: '24m × 15m Lagoon Pillar',
    aspectRatioCss: '1024 / 720',
    note: 'Displayed on 30 Third Mainland Lagoon water pillars (both sides).',
  },
  HIGHWAY: {
    recommendedPx: '1536 × 1080 px',
    aspectLabel: '16:11 Landscape (~1.42:1)',
    worldSize: '26.5m × 15.4m Overhead',
    aspectRatioCss: '1024 / 720',
    note: 'Illuminated highway gantry boards visible down the expressway.',
  },
  BRT: {
    recommendedPx: '1536 × 256 px',
    aspectLabel: '6:1 Ultra-Wide Coach Wrap',
    worldSize: '10.6m × 1.75m Side (Rear 1536 × 1020 px)',
    aspectRatioCss: '1536 / 320',
    note: 'Ultra-wide horizontal coach banner recommended for crisp BRT sides.',
  },
  BUS_STOP: {
    recommendedPx: '1280 × 1100 px',
    aspectLabel: '7:6 Near-Square Mupi (~1.16:1)',
    worldSize: '1.5m × 1.3m Shelter Panel',
    aspectRatioCss: '1024 / 880',
    note: 'Near-square backlit shelter posters at bus stops.',
  },
  LAMP_BANNER: {
    recommendedPx: '512 × 1280 px',
    aspectLabel: '2:5 Vertical Pole Banner',
    worldSize: '1.1m × 2.6m Divider Lamp Pole',
    aspectRatioCss: '2 / 5',
    note: 'Vertical double-sided banners mounted on Mainland divider solar street lamps.',
  },
};

/**
 * Resizes uploaded images onto a sharp max 2048×1024 canvas and emits a session ObjectURL
 * stored purely in volatile RAM — zero base64 strings or blobs are ever persisted to DB.
 */
function resizeImageFileToSessionUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const rawUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => {
      try {
        URL.revokeObjectURL(rawUrl);
      } catch {}
      reject(new Error('Unsupported image format.'));
    };
    img.onload = () => {
      const maxW = 2048;
      const maxH = 1024;
      const ratio = Math.min(1, maxW / Math.max(1, img.width), maxH / Math.max(1, img.height));
      const w = Math.max(64, Math.round(img.width * ratio));
      const h = Math.max(64, Math.round(img.height * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);
      try {
        URL.revokeObjectURL(rawUrl);
      } catch {}
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
          } else {
            resolve(URL.createObjectURL(file));
          }
        },
        'image/jpeg',
        0.92
      );
    };
    img.src = rawUrl;
  });
}

export const BillboardAdminModal: React.FC<BillboardAdminModalProps> = ({
  isOpen,
  onClose,
  onSavedNotice,
  currentDayNumber = 1,
  hasInternet = true,
  onConsumeOnlineData,
  onOpenDataTopUp,
}) => {
  const safeDay = Math.max(1, Math.floor(currentDayNumber || 1));
  const [activeTab, setActiveTab] = useState<BillboardTab>('MALL_NETWORK');
  const [mallAds, setMallAds] = useState<BillboardAd[]>(() => getMallNetworkBillboards(safeDay));
  const [tollAds, setTollAds] = useState<BillboardAd[]>(() => getTollGateBillboards(safeDay));
  const [bridgeWaterAds, setBridgeWaterAds] = useState<BillboardAd[]>(() => getBridgeWaterBillboards(safeDay));
  const [highwayAds, setHighwayAds] = useState<BillboardAd[]>(() => getCustomBillboards(safeDay));
  const [brtAds, setBrtAds] = useState<BillboardAd[]>(() => getBrtBillboards(safeDay));
  const [busStopAds, setBusStopAds] = useState<BillboardAd[]>(() => getBusStopBillboards(safeDay));
  const [lampBannerAds, setLampBannerAds] = useState<BillboardAd[]>(() => getLampBannerBillboards(safeDay));
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [, setCacheVersion] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [previewUseProxy, setPreviewUseProxy] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setMallAds(getMallNetworkBillboards(safeDay));
      setTollAds(getTollGateBillboards(safeDay));
      setBridgeWaterAds(getBridgeWaterBillboards(safeDay));
      setHighwayAds(getCustomBillboards(safeDay));
      setBrtAds(getBrtBillboards(safeDay));
      setBusStopAds(getBusStopBillboards(safeDay));
      setLampBannerAds(getLampBannerBillboards(safeDay));
      setPreviewUseProxy(false);
    }
  }, [isOpen, safeDay]);

  useEffect(() => {
    return subscribeBillboardCacheReady(() => {
      setCacheVersion((v) => v + 1);
      setMallAds(getMallNetworkBillboards(safeDay));
      setTollAds(getTollGateBillboards(safeDay));
      setBridgeWaterAds(getBridgeWaterBillboards(safeDay));
      setHighwayAds(getCustomBillboards(safeDay));
      setBrtAds(getBrtBillboards(safeDay));
      setBusStopAds(getBusStopBillboards(safeDay));
      setLampBannerAds(getLampBannerBillboards(safeDay));
    });
  }, [safeDay]);

  if (!isOpen) return null;

  const activeList =
    activeTab === 'MALL_NETWORK'
      ? mallAds
      : activeTab === 'TOLL_GATE'
        ? tollAds
        : activeTab === 'BRIDGE_WATER'
          ? bridgeWaterAds
          : activeTab === 'BRT'
            ? brtAds
            : activeTab === 'BUS_STOP'
              ? busStopAds
              : activeTab === 'LAMP_BANNER'
                ? lampBannerAds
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
    if (activeTab === 'MALL_NETWORK') {
      setMallAds((prev) => updater(prev));
    } else if (activeTab === 'TOLL_GATE') {
      setTollAds((prev) => updater(prev));
    } else if (activeTab === 'BRIDGE_WATER') {
      setBridgeWaterAds((prev) => updater(prev));
    } else if (activeTab === 'BRT') {
      setBrtAds((prev) => updater(prev));
    } else if (activeTab === 'BUS_STOP') {
      setBusStopAds((prev) => updater(prev));
    } else if (activeTab === 'LAMP_BANNER') {
      setLampBannerAds((prev) => updater(prev));
    } else {
      setHighwayAds((prev) => updater(prev));
    }
  };

  const updateCurrentAd = (patch: Partial<BillboardAd>) => {
    if (!currentAd) return;
    setActiveList((prev) =>
      prev.map((item, i) =>
        i === safeIdx
          ? {
              ...item,
              ...patch,
              isPlayerCampaign: true,
              durationDays: AD_CAMPAIGN_DURATION_DAYS,
              startDay: safeDay,
              expiresDay: safeDay + AD_CAMPAIGN_DURATION_DAYS,
            }
          : item
      )
    );
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !currentAd) return;
    try {
      const objectUrl = await resizeImageFileToSessionUrl(file);
      const sessionRef = storeSessionAdImage(`${currentAd.id}-${Date.now()}`, objectUrl);
      updateCurrentAd({ imageUrl: sessionRef });
      setStatusMsg(
        `HD image loaded in session RAM (7-day campaign)! Click Save & Apply to broadcast live — zero images saved to DB.`
      );
    } catch {
      setStatusMsg('Could not process that image file. Try a crisp PNG or JPG.');
    }
  };

  const handleAddSlide = () => {
    const newAd: BillboardAd =
      activeTab === 'MALL_NETWORK'
        ? {
            id: `mall-ad-${Date.now()}`,
            slot: 'MALL_NETWORK',
            brandName: 'MY LAGOS BRAND • MARYLAND',
            tagline: '7-Day Mega LED Campaign Across Purple Maryland & All City Malls',
            bgColor: '#111317',
            textColor: '#ffffff',
            accentColor: '#a855f7',
            distanceMarkerMeters: 2708,
            showLights: true,
            isPlayerCampaign: true,
            durationDays: AD_CAMPAIGN_DURATION_DAYS,
            startDay: safeDay,
            expiresDay: safeDay + AD_CAMPAIGN_DURATION_DAYS,
          }
        : activeTab === 'TOLL_GATE'
          ? {
              id: `toll-ad-${Date.now()}`,
              slot: 'TOLL_GATE',
              brandName: 'NEW TOLL PLAZA AD',
              tagline: 'Custom 7-day illuminated ad at Lekki Toll Gate Pillar',
              bgColor: '#1e3a8a',
              textColor: '#ffffff',
              accentColor: '#facc15',
              distanceMarkerMeters: 7350,
              showLights: true,
              isPlayerCampaign: true,
              durationDays: AD_CAMPAIGN_DURATION_DAYS,
              startDay: safeDay,
              expiresDay: safeDay + AD_CAMPAIGN_DURATION_DAYS,
            }
          : activeTab === 'BRIDGE_WATER'
            ? {
                id: `bw-ad-${Date.now()}`,
                slot: 'BRIDGE_WATER',
                brandName: 'MY LAGOS BRAND',
                tagline: '3rd Mainland Lagoon Water Pillar Billboard (7-Day Run)',
                bgColor: '#0f172a',
                textColor: '#ffffff',
                accentColor: '#38bdf8',
                distanceMarkerMeters: Math.min(5410, 2235 + bridgeWaterAds.length * 105),
                showLights: true,
                isPlayerCampaign: true,
                durationDays: AD_CAMPAIGN_DURATION_DAYS,
                startDay: safeDay,
                expiresDay: safeDay + AD_CAMPAIGN_DURATION_DAYS,
              }
            : activeTab === 'BRT'
              ? {
                  id: `brt-ad-${Date.now()}`,
                  slot: 'BRT',
                  brandName: 'NEW BRT COACH AD',
                  tagline: '7-day run across all BRT Bus side & rear ad panels',
                  bgColor: '#0369a1',
                  textColor: '#ffffff',
                  accentColor: '#facc15',
                  distanceMarkerMeters: 0,
                  showLights: true,
                  isPlayerCampaign: true,
                  durationDays: AD_CAMPAIGN_DURATION_DAYS,
                  startDay: safeDay,
                  expiresDay: safeDay + AD_CAMPAIGN_DURATION_DAYS,
                }
              : activeTab === 'BUS_STOP'
                ? {
                    id: `busstop-ad-${Date.now()}`,
                    slot: 'BUS_STOP',
                    brandName: 'NEW BUS STOP AD',
                    tagline: '7-day illuminated backlit Mupi display at Lagos Bus Stops',
                    bgColor: '#14532d',
                    textColor: '#ffffff',
                    accentColor: '#4ade80',
                    distanceMarkerMeters: 0,
                    showLights: true,
                    isPlayerCampaign: true,
                    durationDays: AD_CAMPAIGN_DURATION_DAYS,
                    startDay: safeDay,
                    expiresDay: safeDay + AD_CAMPAIGN_DURATION_DAYS,
                  }
                : activeTab === 'LAMP_BANNER'
                  ? {
                      id: `lamp-banner-${Date.now()}`,
                      slot: 'LAMP_BANNER',
                      brandName: 'LAGOS STREET BANNER',
                      tagline: 'Mainland Divider Solar Lamp Banner',
                      bgColor: '#0f172a',
                      textColor: '#ffffff',
                      accentColor: '#facc15',
                      distanceMarkerMeters: 0,
                      showLights: true,
                      isPlayerCampaign: true,
                      durationDays: AD_CAMPAIGN_DURATION_DAYS,
                      startDay: safeDay,
                      expiresDay: safeDay + AD_CAMPAIGN_DURATION_DAYS,
                    }
                  : {
                    id: `hw-ad-${Date.now()}`,
                    slot: 'HIGHWAY',
                    brandName: 'LAGOS BRAND SPOTLIGHT',
                    tagline: '7-Day Expressway Overhead LED Gantry',
                    bgColor: '#14532d',
                    textColor: '#ffffff',
                    accentColor: '#4ade80',
                    distanceMarkerMeters: 1500,
                    isPlayerCampaign: true,
                    durationDays: AD_CAMPAIGN_DURATION_DAYS,
                    startDay: safeDay,
                    expiresDay: safeDay + AD_CAMPAIGN_DURATION_DAYS,
                  };
    const nextIdx = activeList.length;
    setActiveList((prev) => [...prev, newAd]);
    setSelectedIdx(nextIdx);
  };

  const handleLoadMallPreset = (preset: BillboardAd) => {
    if (!currentAd) return;
    updateCurrentAd({
      brandName: preset.brandName,
      tagline: preset.tagline,
      bgColor: preset.bgColor,
      textColor: preset.textColor,
      accentColor: preset.accentColor,
      imageUrl: '',
    });
    setStatusMsg(`Loaded ${preset.brandName} preset (7-day cycle). Click Save & Apply to broadcast!`);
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
    if (hasInternet === false) {
      setStatusMsg('No Data — Top Up Bundle to publish My Ads updates to Lagos billboards.');
      return;
    }
    if (onConsumeOnlineData) {
      const net = onConsumeOnlineData(DATA_BURN_RATES_MB.ADS_BANK_QCASH_ACTION);
      if (!net.ok) {
        setStatusMsg(net.error || 'No Data — Top Up Bundle to publish My Ads updates.');
        return;
      }
    }
    const norm = (list: BillboardAd[]) =>
      list.map((ad) => (ad.imageUrl ? { ...ad, imageUrl: normalizeAdUrl(ad.imageUrl) } : ad));
    const nMall = norm(mallAds);
    const nToll = norm(tollAds);
    const nBridge = norm(bridgeWaterAds);
    const nHighway = norm(highwayAds);
    const nBrt = norm(brtAds);
    const nBusStop = norm(busStopAds);
    const nLampBanner = norm(lampBannerAds);
    setMallAds(nMall);
    setTollAds(nToll);
    setBridgeWaterAds(nBridge);
    setHighwayAds(nHighway);
    setBrtAds(nBrt);
    setBusStopAds(nBusStop);
    setLampBannerAds(nLampBanner);
    saveMallNetworkBillboards(nMall, safeDay);
    saveTollGateBillboards(nToll, safeDay);
    saveBridgeWaterBillboards(nBridge, safeDay);
    saveCustomBillboards(nHighway, safeDay);
    saveBrtBillboards(nBrt, safeDay);
    saveBusStopBillboards(nBusStop, safeDay);
    saveLampBannerBillboards(nLampBanner, safeDay);
    const msg =
      'Ads pushed live for 7 in-game days! Malls, Toll Gate, 3MB Pillars, Highway, BRT, Bus Stops & Street Lamp Banners updated.';
    setStatusMsg(msg);
    onSavedNotice?.(msg);
  };

  const handleResetDefaults = () => {
    resetAllBillboardsToDefault(safeDay);
    setMallAds(getMallNetworkBillboards(safeDay));
    setTollAds(getTollGateBillboards(safeDay));
    setBridgeWaterAds(getBridgeWaterBillboards(safeDay));
    setHighwayAds(getCustomBillboards(safeDay));
    setBrtAds(getBrtBillboards(safeDay));
    setBusStopAds(getBusStopBillboards(safeDay));
    setLampBannerAds(getLampBannerBillboards(safeDay));
    setSelectedIdx(0);
    setStatusMsg('Reset all billboards and Street Lamp Banners to defaults.');
    onSavedNotice?.('Billboards reset to defaults.');
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[130] bg-stone-950/95 flex items-center justify-center p-3 sm:p-4 pointer-events-auto"
    >
      <div className="w-full max-w-3xl bg-stone-900 border-2 border-purple-400/70 rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col max-h-[92vh] space-y-3.5">
        {hasInternet === false && (
          <NoDataPromptBanner
            title="No Data — My Ads Sync Paused (1.0 MB/push)"
            onTopUp={onOpenDataTopUp}
          />
        )}
        {/* Header */}
        <div className="flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-purple-500/20 border border-purple-400/60 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-purple-300" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold text-purple-300 uppercase tracking-wider flex items-center gap-2 flex-wrap">
                <span>My Ads Studio · Day {safeDay}</span>
                <span className="px-1.5 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30">
                  7-DAY CAMPAIGNS · NO DB IMAGE BLOAT
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black font-['Bungee'] text-white truncate">
                Broadcast Live Billboard Ads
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
        <div className="grid grid-cols-2 sm:grid-cols-7 gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('MALL_NETWORK');
              setSelectedIdx(0);
              setStatusMsg(null);
            }}
            className={`px-2 py-2 rounded-2xl border text-left transition cursor-pointer ${
              activeTab === 'MALL_NETWORK'
                ? 'bg-purple-500/25 border-purple-400 text-white'
                : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
            }`}
          >
            <div className="text-[11px] font-black flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-purple-300 shrink-0" />
              <span className="truncate">Malls LED</span>
            </div>
            <div className="text-[9px] font-mono text-stone-400 mt-0.5 truncate">
              Maryland+8 ({mallAds.length})
            </div>
          </button>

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
              Coach ({brtAds.length})
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('BUS_STOP');
              setSelectedIdx(0);
              setStatusMsg(null);
            }}
            className={`px-2 py-2 rounded-2xl border text-left transition cursor-pointer ${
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

          <button
            type="button"
            onClick={() => {
              setActiveTab('LAMP_BANNER');
              setSelectedIdx(0);
              setStatusMsg(null);
            }}
            className={`px-2 py-2 rounded-2xl border text-left transition cursor-pointer ${
              activeTab === 'LAMP_BANNER'
                ? 'bg-amber-500/25 border-amber-400 text-white'
                : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
            }`}
          >
            <div className="text-[11px] font-black flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="truncate">Lamp Banners</span>
            </div>
            <div className="text-[9px] font-mono text-stone-400 mt-0.5 truncate">
              Poles ({lampBannerAds.length})
            </div>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 sm:grid-cols-12 gap-3 pr-0.5">
          {/* Slide selector */}
          <div className="sm:col-span-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 font-bold">
                Active 7-Day Slides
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
              {activeList.map((ad, idx) => {
                const daysLeft = getAdRemainingDays(ad, safeDay);
                return (
                  <div
                    key={ad.id}
                    onClick={() => setSelectedIdx(idx)}
                    className={`p-2 rounded-xl border cursor-pointer transition flex items-center justify-between gap-1.5 ${
                      idx === safeIdx
                        ? 'bg-stone-800 border-purple-400 text-white'
                        : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">
                        {idx + 1}. {ad.brandName || 'Untitled Ad'}
                      </div>
                      <div className="text-[10px] font-mono text-stone-400 truncate flex items-center gap-1.5">
                        <span>{ad.imageUrl ? '🖼 Session HD Img' : '🔤 Vector LED'}</span>
                        <span>· {daysLeft}/{AD_CAMPAIGN_DURATION_DAYS}d</span>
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
                );
              })}
            </div>
          </div>

          {/* Editor & Live Preview */}
          {currentAd && (
            <div className="sm:col-span-8 space-y-3 bg-stone-950 border border-stone-800 rounded-2xl p-3">
              {/* Recommended Frame Size Guide + 7-day Badge */}
              <div className="px-3 py-2 rounded-xl bg-stone-900 border border-purple-400/35 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono font-black text-purple-300 uppercase">
                    Sharp LED Spec: {currentFrameSpec.recommendedPx} · {currentFrameSpec.aspectLabel}
                  </div>
                  <div className="text-[10px] text-stone-400 truncate">
                    {currentFrameSpec.note}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-[10px] font-mono font-bold text-emerald-300 shrink-0 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{getAdRemainingDays(currentAd, safeDay)} / {AD_CAMPAIGN_DURATION_DAYS}d Active</span>
                </span>
              </div>

              {activeTab === 'MALL_NETWORK' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono text-stone-400 mr-1">Presets:</span>
                  {DEFAULT_MALL_NETWORK_ADS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleLoadMallPreset(preset)}
                      className="px-2 py-1 rounded-lg bg-stone-900 hover:bg-purple-500/20 border border-stone-700 hover:border-purple-400 text-[10px] font-bold text-stone-200 cursor-pointer"
                    >
                      {preset.brandName.split('•')[0].trim()}
                    </button>
                  ))}
                </div>
              )}

              {/* Live LED Board Preview */}
              <div
                className="relative w-full max-h-52 rounded-xl overflow-hidden flex flex-col justify-between p-2 border-2 shadow-inner"
                style={{
                  aspectRatio: currentFrameSpec.aspectRatioCss,
                  background: `linear-gradient(135deg, ${currentAd.bgColor || '#111317'}, #09090b)`,
                  borderColor: currentAd.accentColor || '#a855f7',
                  boxShadow:
                    currentAd.showLights !== false
                      ? `0 0 22px ${currentAd.accentColor || '#a855f7'}44`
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
                      <div className="shrink-0 bg-stone-950/90 px-2.5 py-1 rounded-lg border border-white/10 flex items-center justify-between gap-2">
                        <div
                          className="text-xs font-black font-['Bungee'] truncate"
                          style={{ color: currentAd.accentColor || '#facc15' }}
                        >
                          {currentAd.brandName}
                        </div>
                        <span className="text-[9px] font-mono text-emerald-300 shrink-0">
                          {getAdRemainingDays(currentAd, safeDay)}d left
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-block px-2 py-0.5 rounded text-[9px] font-black font-mono text-stone-950"
                        style={{ backgroundColor: currentAd.accentColor || '#a855f7' }}
                      >
                        {activeTab === 'MALL_NETWORK'
                          ? 'PURPLE MARYLAND • ALL MALLS LED'
                          : activeTab === 'TOLL_GATE'
                            ? 'LEKKI TOLL LED PILLAR'
                            : activeTab === 'BRIDGE_WATER'
                              ? '3MB LAGOON BILLBOARD'
                              : activeTab === 'BRT'
                                ? 'LAGOS BRT LIVE WRAP'
                                : activeTab === 'BUS_STOP'
                                  ? 'BUS STOP SHELTER MUPI'
                                  : activeTab === 'LAMP_BANNER'
                                    ? 'STREET LAMP POLE BANNER'
                                    : 'HIGHWAY LED GANTRY'}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-black/60 text-[9px] font-mono text-stone-200">
                        {getAdRemainingDays(currentAd, safeDay)}/{AD_CAMPAIGN_DURATION_DAYS} DAYS
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-black font-['Bungee'] text-white truncate">
                        {currentAd.brandName || 'ADVERTISE HERE'}
                      </div>
                      <div
                        className="text-[11px] font-semibold truncate"
                        style={{ color: currentAd.accentColor || '#a855f7' }}
                      >
                        {currentAd.tagline || 'Upload HD banner or paste external image URL below'}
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
                    <span>Upload HD Image ({currentFrameSpec.recommendedPx})</span>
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
                    <span>Or Image Link (https://... · uploaded files stay live in RAM, never saved to DB)</span>
                  </label>
                  <input
                    type="text"
                    value={isNonPersistentImageRef(currentAd.imageUrl) ? '' : currentAd.imageUrl || ''}
                    placeholder={
                      isNonPersistentImageRef(currentAd.imageUrl)
                        ? 'Session HD image active on 3D billboards (not saved to DB)'
                        : 'https://example.com/banner.jpg'
                    }
                    onChange={(e) => {
                      setPreviewUseProxy(false);
                      updateCurrentAd({ imageUrl: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-purple-400"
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
                    placeholder="e.g. PURPLE MARYLAND VIP"
                    className="w-full px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white focus:outline-none focus:border-purple-400"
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
                      className="w-full px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white focus:outline-none focus:border-purple-400"
                    />
                  ) : (
                    <input
                      type="text"
                      value={currentAd.tagline}
                      onChange={(e) => updateCurrentAd({ tagline: e.target.value })}
                      placeholder="Subtitle text"
                      className="w-full px-3 py-1.5 rounded-xl bg-stone-900 border border-stone-700 text-xs text-white focus:outline-none focus:border-purple-400"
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
                {(activeTab === 'TOLL_GATE' || activeTab === 'MALL_NETWORK') && (
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrentAd({ showLights: currentAd.showLights === false })
                    }
                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold cursor-pointer ${
                      currentAd.showLights !== false
                        ? 'bg-purple-500/20 border-purple-400 text-purple-200'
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
              className="px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-black font-['Bungee'] text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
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
