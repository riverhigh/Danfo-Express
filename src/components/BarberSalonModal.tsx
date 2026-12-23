import React, { useState } from 'react';
import { Scissors, X, Check } from 'lucide-react';
import type { HairStyleId } from '../types/game';
import { soundEngine } from '../audio/soundEngine';

export interface BarberSalonModalProps {
  isOpen: boolean;
  onClose: () => void;
  gender?: 'MALE' | 'FEMALE';
  walletNaira: number;
  bankBalanceNaira: number;
  currentHairStyle?: HairStyleId;
  onPayAndApplyStyle: (styleId: HairStyleId, styleName: string, priceNaira: number) => void;
}

const MALE_HAIRSTYLES: Array<{ id: HairStyleId; name: string; price: number; desc: string }> = [
  { id: 'SHORT_FADE', name: 'Sharp Skin Fade', price: 3500, desc: 'Crisp Lagos barber fade with lined edges' },
  { id: 'LOW_CUT', name: 'Executive Low Cut', price: 2500, desc: 'Clean close crop for business & driving' },
  { id: 'DREADS', name: 'Twisted Dreadlocks', price: 15000, desc: 'Retwisted starter locs with parting' },
  { id: 'CORNROWS', name: 'All-Back Cornrows', price: 8500, desc: 'Tight braided rows straight back' },
  { id: 'AFRO_PUFF', name: 'Classic Afro Waves', price: 5000, desc: 'Sculpted sponge afro with taper sides' },
];

const FEMALE_HAIRSTYLES: Array<{ id: HairStyleId; name: string; price: number; desc: string }> = [
  { id: 'BOB_WIG', name: 'Silky Bone-Straight Bob', price: 22000, desc: 'Sleek chin-length parted bob wig' },
  { id: 'BOX_BRAIDS', name: 'Long Knotless Box Braids', price: 18500, desc: 'Shoulder-to-waist neat box braids' },
  { id: 'AFRO_PUFF', name: 'Volume Curly Afro Puff', price: 9500, desc: 'Natural sculpted puff with laid edges' },
  { id: 'LONG_SLEEK', name: 'Sleek Long Lace Front', price: 28000, desc: 'Glossy waist-length flowing hair' },
  { id: 'PONYTAIL', name: 'High Sleek Ponytail', price: 12000, desc: 'Tight snatched high ponytail' },
];

export const BarberSalonModal: React.FC<BarberSalonModalProps> = ({
  isOpen,
  onClose,
  gender = 'MALE',
  walletNaira,
  bankBalanceNaira,
  currentHairStyle,
  onPayAndApplyStyle,
}) => {
  const [selectedTab, setSelectedTab] = useState<'MALE' | 'FEMALE'>(gender);
  const [status, setStatus] = useState<string>('');

  if (!isOpen) return null;

  const list = selectedTab === 'MALE' ? MALE_HAIRSTYLES : FEMALE_HAIRSTYLES;
  const activeStyle =
    currentHairStyle ||
    ((() => {
      try {
        return (localStorage.getItem('danfo_hair_style') as HairStyleId) || (gender === 'FEMALE' ? 'BOX_BRAIDS' : 'SHORT_FADE');
      } catch {
        return gender === 'FEMALE' ? 'BOX_BRAIDS' : 'SHORT_FADE';
      }
    })());

  return (
    <div
      className="fixed inset-0 z-[145] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-pink-400/35 shadow-2xl overflow-hidden text-white">
        <div className="px-4 py-3 bg-gradient-to-r from-pink-700/35 via-purple-800/30 to-slate-900 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scissors className="w-5 h-5 text-pink-300" />
            <div>
              <div className="text-sm font-black tracking-wide">
                {selectedTab === 'MALE' ? 'LAGOS BARBER SHOP' : 'EKO GLAM HAIR SALON'}
              </div>
              <div className="text-[10px] text-pink-200/80 font-mono">
                5 Male &amp; 5 Female Styles · Pay Cash/Bank
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedTab('MALE')}
              className={`py-2 rounded-xl text-xs font-black cursor-pointer ${
                selectedTab === 'MALE'
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              💈 Barber (5 Male)
            </button>
            <button
              type="button"
              onClick={() => setSelectedTab('FEMALE')}
              className={`py-2 rounded-xl text-xs font-black cursor-pointer ${
                selectedTab === 'FEMALE'
                  ? 'bg-pink-400 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              💇🏽‍♀️ Salon (5 Female)
            </button>
          </div>

          <div className="space-y-2 max-h-[55dvh] overflow-y-auto pr-0.5">
            {list.map((style) => {
              const isCurrent = activeStyle === style.id;
              const canAfford = walletNaira >= style.price || bankBalanceNaira >= style.price;
              return (
                <div
                  key={`${selectedTab}-${style.id}`}
                  className="p-3 rounded-xl bg-slate-950 border border-white/10 flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white flex items-center gap-1.5">
                      <span>{style.name}</span>
                      {isCurrent && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <div className="text-[10.5px] text-slate-400 mt-0.5">{style.desc}</div>
                  </div>
                  <button
                    type="button"
                    disabled={isCurrent || !canAfford}
                    onClick={() => {
                      soundEngine.playCoin();
                      try {
                        localStorage.setItem('danfo_hair_style', style.id);
                      } catch {}
                      onPayAndApplyStyle(style.id, style.name, style.price);
                      setStatus(`✨ Fresh look! Switched to ${style.name} (-₦${style.price.toLocaleString()}).`);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10.5px] font-black shrink-0 cursor-pointer flex items-center gap-1 ${
                      isCurrent
                        ? 'bg-emerald-900/40 text-emerald-300 cursor-default'
                        : canAfford
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {isCurrent ? <Check className="w-3.5 h-3.5" /> : null}
                    {isCurrent ? 'Wearing' : `₦${style.price.toLocaleString()}`}
                  </button>
                </div>
              );
            })}
          </div>

          {status && <div className="text-xs font-bold text-emerald-300 text-center">{status}</div>}
        </div>
      </div>
    </div>
  );
};
