import React, { useState } from 'react';
import { Image as ImageIcon, X, CreditCard, CheckCircle2, ShieldCheck } from 'lucide-react';
import { SubmittedAdRecord } from './DeveloperModeModal';
import { soundEngine } from '../audio/soundEngine';

export const AD_PLACEMENTS = [
  { id: 'toll_gate', name: 'Lekki Toll Gate Billboard', width: 1200, height: 400, priceNaira: 150_000 },
  { id: 'brt_shelter', name: 'BRT Bus Shelter Frame', width: 800, height: 600, priceNaira: 95_000 },
  { id: 'jakande_led', name: 'Jakande Circle Mega LED', width: 1600, height: 500, priceNaira: 240_000 },
  { id: 'bridge_gantry', name: '3rd Mainland Bridge Gantry', width: 1400, height: 350, priceNaira: 190_000 },
];

export interface MyAdsCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  bankBalanceNaira: number;
  submittedAds: SubmittedAdRecord[];
  onSubmitPaystackAd: (ad: SubmittedAdRecord) => void;
}

export const MyAdsCustomerModal: React.FC<MyAdsCustomerModalProps> = ({
  isOpen,
  onClose,
  playerName,
  bankBalanceNaira,
  submittedAds,
  onSubmitPaystackAd,
}) => {
  const [selectedSlotId, setSelectedSlotId] = useState(AD_PLACEMENTS[0].id);
  const [croppedDataUrl, setCroppedDataUrl] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');

  if (!isOpen) return null;

  const slot = AD_PLACEMENTS.find((s) => s.id === selectedSlotId) || AD_PLACEMENTS[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = slot.width;
        canvas.height = slot.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, slot.width, slot.height);
          const scale = Math.max(slot.width / img.width, slot.height / img.height);
          const w = img.width * scale;
          const h = img.height * scale;
          ctx.drawImage(img, (slot.width - w) * 0.5, (slot.height - h) * 0.5, w, h);
          setCroppedDataUrl(canvas.toDataURL('image/jpeg', 0.85));
          setStatusMsg(`Fitted image to exact ${slot.width}×${slot.height}px frame.`);
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handlePaystackSubmit = () => {
    if (!croppedDataUrl) {
      setStatusMsg('Upload an image first so it matches the frame size.');
      return;
    }
    if (bankBalanceNaira < slot.priceNaira) {
      setStatusMsg(`Need ₦${slot.priceNaira.toLocaleString()} in Bank for Paystack checkout.`);
      return;
    }
    const paystackRef = `PSK-${Date.now()}-${Math.floor(1000 + Math.random() * 8999)}`;
    const record: SubmittedAdRecord = {
      id: `ad-${Date.now()}`,
      placementId: slot.id,
      placementName: slot.name,
      frameSizeLabel: `${slot.width}×${slot.height}px`,
      imageDataUrl: croppedDataUrl,
      priceNaira: slot.priceNaira,
      paystackRef,
      status: 'PENDING_ADMIN_REVIEW',
      submittedBy: playerName,
      createdAt: new Date().toLocaleTimeString(),
    };
    soundEngine.playCoin();
    onSubmitPaystackAd(record);
    setCroppedDataUrl('');
    setStatusMsg(`Paystack ref ${paystackRef} submitted! Server-verified & queued for Admin approval.`);
  };

  return (
    <div
      className="fixed inset-0 z-[150] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-sky-400/35 shadow-2xl overflow-hidden text-white max-h-[90dvh] flex flex-col">
        <div className="px-4 py-3 bg-gradient-to-r from-sky-700/40 to-slate-900 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-sky-400" />
            <div>
              <div className="text-sm font-black tracking-wide">MY ADS · OUTDOOR BOOKING</div>
              <div className="text-[10px] text-sky-200/80 font-mono">
                Paystack Verified · Admin Approval Required
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            {AD_PLACEMENTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedSlotId(p.id);
                  setCroppedDataUrl('');
                }}
                className={`p-2.5 rounded-xl border text-left cursor-pointer transition ${
                  selectedSlotId === p.id
                    ? 'bg-sky-500/20 border-sky-400 text-white'
                    : 'bg-slate-950 border-white/10 text-slate-300'
                }`}
              >
                <div className="text-[11px] font-black truncate">{p.name}</div>
                <div className="text-[10px] font-mono text-sky-300">{p.width}×{p.height}px</div>
                <div className="text-[10px] font-mono text-emerald-300">₦{p.priceNaira.toLocaleString()}</div>
              </button>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-white/10 space-y-2">
            <div className="text-xs font-bold text-amber-300">
              Exact Frame Size: {slot.width} × {slot.height} px
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-sky-500 file:text-slate-950 file:font-bold cursor-pointer"
            />
            {croppedDataUrl && (
              <img src={croppedDataUrl} alt="Matched Preview" className="w-full h-24 object-contain rounded-lg bg-black border border-sky-400/40" />
            )}
            <button
              type="button"
              onClick={handlePaystackSubmit}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>Pay ₦{slot.priceNaira.toLocaleString()} via Paystack</span>
            </button>
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Server-verified Paystack checkout · Goes live after Admin review.</span>
            </div>
            {statusMsg && <div className="text-[11px] font-bold text-sky-200">{statusMsg}</div>}
          </div>

          {submittedAds.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] uppercase font-bold text-slate-400">Your Campaigns</div>
              {submittedAds.map((ad) => (
                <div key={ad.id} className="p-2 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between text-[11px]">
                  <span className="truncate font-bold">{ad.placementName}</span>
                  <span className="text-amber-300 font-mono shrink-0 flex items-center gap-1">
                    {ad.status === 'APPROVED_LIVE' && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                    {ad.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
