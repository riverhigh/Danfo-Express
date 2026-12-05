import React, { useState } from 'react';
import { X, Navigation } from 'lucide-react';

export type MapLocation = {
  id: string;
  name: string;
  label: string;
  icon: string;
  x: number; // % from left
  y: number; // % from top
  type: 'JUNCTION' | 'GARAGE' | 'DEALERSHIP' | 'MARKET' | 'GAS_STATION' | 'HOME' | 'PARK' | 'BOUTIQUE' | 'LOUNGE' | 'TOILET';
  description: string;
  color: string;
};

const LAGOS_LOCATIONS: MapLocation[] = [
  { id: 'home-mushin', name: 'Mushin Home', label: 'HOME', icon: '🏠', x: 22, y: 60, type: 'HOME', description: 'Your base. Sleep, cook, and save game here.', color: 'bg-emerald-400' },
  { id: 'park-oshodi', name: 'Oshodi Motor Park', label: 'PARK', icon: '🚍', x: 35, y: 52, type: 'PARK', description: 'Pick up passengers. Start your daily Danfo shift.', color: 'bg-amber-400' },
  { id: 'wc-cleanway', name: 'Roadside Mobile WC Bays', label: 'WC', icon: '🚽', x: 32, y: 49, type: 'TOILET', description: 'Clean portable street toilets at 155m, 640m, 1040m & 2230m. Relieve bladder & wash hands away from home!', color: 'bg-sky-400' },
  { id: 'boutique-eko-drip', name: 'Eko Drip 3D Boutique', label: 'BOUTIQUE', icon: '👕', x: 34, y: 44, type: 'BOUTIQUE', description: 'Walk-in 3D fashion store at 360m. Try & buy suits, streetwear, Agbada & Ankara!', color: 'bg-teal-400' },
  { id: 'lounge-palmwine', name: "Oba's Palm Wine & Beer Lounge", label: 'LOUNGE', icon: '🌴', x: 39, y: 40, type: 'LOUNGE', description: '3D outdoor palm wine, chilled beer & pepper soup deck at 435m (+X Left side). Hang out & boost vibes!', color: 'bg-amber-500' },
  { id: 'junction-ikeja', name: 'Ikeja Along', label: 'JUNCTION', icon: '📍', x: 28, y: 38, type: 'JUNCTION', description: 'Busy junction. Pick up Ikeja commuters.', color: 'bg-sky-400' },
  { id: 'dealership-ladipo', name: "Ladipo Car Dealership", label: 'DEALERSHIP', icon: '🚗', x: 48, y: 45, type: 'DEALERSHIP', description: 'Buy new Danfos, electric scooters, and private cars.', color: 'bg-purple-400' },
  { id: 'market-oshodi', name: 'Oshodi Market', label: 'MARKET', icon: '🛒', x: 38, y: 58, type: 'MARKET', description: 'Buy Kolo pot, groceries and spare parts here.', color: 'bg-rose-400' },
  { id: 'gas-total', name: 'Total Fuel Station', label: 'FUEL', icon: '⛽', x: 55, y: 40, type: 'GAS_STATION', description: 'Refuel your Danfo. Diesel ₦950/litre.', color: 'bg-orange-400' },
  { id: 'junction-maryland', name: 'Maryland Junction', label: 'JUNCTION', icon: '📍', x: 45, y: 32, type: 'JUNCTION', description: 'Route to Ikeja or Third Mainland.', color: 'bg-sky-400' },
  { id: 'park-cms', name: 'CMS Marina Terminal', label: 'PARK', icon: '🚌', x: 64, y: 74, type: 'PARK', description: 'Lagos Island terminus across Third Mainland Bridge (2020m Left). Premium Island fares.', color: 'bg-amber-400' },
  { id: 'garage-anthony', name: 'Anthony Auto Garage', label: 'GARAGE', icon: '🔧', x: 42, y: 24, type: 'GARAGE', description: 'Mechanics row. Repair, upgrade and tune your bus.', color: 'bg-stone-400' },
  { id: 'junction-ojuelegba', name: 'Ojuelegba', label: 'JUNCTION', icon: '📍', x: 52, y: 60, type: 'JUNCTION', description: 'The heart of Lagos streets. Busy crossroads.', color: 'bg-sky-400' },
  { id: 'junction-yaba', name: 'Yaba', label: 'JUNCTION', icon: '📍', x: 55, y: 55, type: 'JUNCTION', description: 'Tech hub area. Students and workers commute here.', color: 'bg-sky-400' },
  { id: 'gas-oando', name: 'Oando Filling Station', label: 'FUEL', icon: '⛽', x: 30, y: 48, type: 'GAS_STATION', description: 'Cheaper diesel. Sometimes has long queues.', color: 'bg-orange-400' },
  { id: 'junction-bridge', name: 'Third Mainland Bridge', label: 'JUNCTION', icon: '🌉', x: 65, y: 48, type: 'JUNCTION', description: 'Open via Oworonshoki ramp (2020m)! 80 km/h elevated Lagoon highway past Makoko to Island. Keke Napep banned.', color: 'bg-sky-400' },
  { id: 'junction-obalende', name: 'Obalende (3rd Mainland Exit)', label: 'JUNCTION', icon: '🏛️', x: 68, y: 60, type: 'JUNCTION', description: 'Island interchange & bus terminal (5660m) right below Third Mainland Bridge.', color: 'bg-emerald-400' },
  { id: 'junction-vi', name: 'Victoria Island', label: 'JUNCTION', icon: '🏢', x: 74, y: 69, type: 'JUNCTION', description: 'Falomo Bridge & Eko Hotel terminus (5860m) with return loop back to Mainland. Premium Island fares!', color: 'bg-sky-400' },
];

interface MainMapProps {
  isOpen?: boolean;
  onClose: () => void;
  onNavigateTo: (loc: any) => void;
  walletNaira: number;
}

export const MainMap: React.FC<MainMapProps> = ({ isOpen, onClose, onNavigateTo, walletNaira }) => {
  const [selectedLoc, setSelectedLoc] = useState<MapLocation | null>(null);

  if (!isOpen) return null;

  const handleRoute = () => {
    if (selectedLoc) {
      onNavigateTo(selectedLoc);
      onClose();
    }
  };

  return (
    <div className="absolute inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      {/* Container holding the map UI */}
      <div className="relative w-full max-w-6xl h-[85vh] bg-sky-300 rounded-3xl overflow-hidden shadow-2xl border border-stone-800 flex flex-col">
        {/* Header */}
        <div className="min-h-14 py-2 sm:py-0 sm:h-16 bg-stone-900 flex items-center justify-between px-3 sm:px-6 gap-2 shrink-0 border-b border-stone-800 z-20">
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-black font-['Bungee'] text-white truncate">Lagos Life Map</h2>
            <div className="text-[11px] sm:text-xs font-mono text-stone-400 truncate">Select destination to navigate</div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="px-3 sm:px-4 py-1.5 bg-stone-800 rounded-full font-black text-emerald-400 text-xs sm:text-sm font-mono shadow-inner border border-stone-700 tabular-nums">
              ₦{walletNaira.toLocaleString()}
            </div>
            <button onClick={onClose} className="w-9 h-9 sm:w-10 sm:h-10 bg-rose-500 hover:bg-rose-600 rounded-full flex items-center justify-center text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 3D Isometric Map Area */}
        <div className="flex-1 relative overflow-hidden bg-[#73c2fb] cursor-grab active:cursor-grabbing flex items-center justify-center">
          
          {/* Isometric Wrapper */}
          <div
            className="w-[1200px] h-[800px] shrink-0 relative transition-transform duration-700 ease-out scale-[0.34] sm:scale-[0.55] md:scale-[0.8]"
            style={{
              transform: 'perspective(1200px) rotateX(55deg) rotateZ(-35deg)',
              transformStyle: 'preserve-3d',
              boxShadow: '0 40px 100px rgba(0,0,0,0.5)'
            }}
          >
            {/* The Map Ground Surface */}
            <div className="absolute inset-0 bg-[#a1d99b] rounded-lg border-8 border-stone-700 overflow-hidden" style={{ transformStyle: 'preserve-3d' }}>
              {/* Fake Roads Background */}
              <svg className="w-full h-full opacity-60" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M 0 40 L 100 40 M 0 45 L 100 45 M 0 60 L 100 60" stroke="#333" strokeWidth="2" fill="none" />
                <path d="M 40 0 L 40 100 M 50 0 L 50 100 M 70 0 L 70 100" stroke="#333" strokeWidth="2" fill="none" />
                <rect x="10" y="10" width="20" height="20" fill="#74c476" />
                <rect x="60" y="15" width="30" height="20" fill="#74c476" />
                <rect x="15" y="70" width="20" height="20" fill="#74c476" />
              </svg>

              {LAGOS_LOCATIONS.map((loc) => (
                <div
                  key={loc.id}
                  className="absolute group transition-transform hover:scale-110 z-10"
                  style={{ 
                    left: `${loc.x}%`, 
                    top: `${loc.y}%`,
                    transformStyle: 'preserve-3d',
                  }}
                  onPointerDown={() => setSelectedLoc(loc)}
                >
                  {/* Pin standing up vertically from the isometric plane */}
                  <div 
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-2xl border-2 border-stone-900 cursor-pointer ${loc.color} ${selectedLoc?.id === loc.id ? 'ring-4 ring-white animate-bounce' : ''}`}
                    style={{
                      transform: 'rotateZ(35deg) rotateX(-55deg) translateZ(20px) translateY(-20px)',
                      boxShadow: 'inset 0 -3px 0 rgba(0,0,0,0.3), 0 15px 15px rgba(0,0,0,0.6)'
                    }}
                  >
                    {loc.icon}
                  </div>
                  
                  {/* Floor Shadow */}
                  <div className="absolute top-1/2 left-1/2 w-8 h-3 bg-black/40 rounded-full blur-sm -translate-x-1/2 -translate-y-1/2" />
                </div>
              ))}

              {/* 3D Billboards */}
              {[
                { x: 30, y: 20, brand: "MTN", color: "bg-yellow-400" },
                { x: 65, y: 40, brand: "GLO", color: "bg-green-500" },
                { x: 25, y: 70, brand: "AIRTEL", color: "bg-red-500" },
                { x: 75, y: 75, brand: "LAGOSEXPRESS", color: "bg-stone-900" }
              ].map((board, i) => (
                <div key={i} className="absolute" style={{ left: `${board.x}%`, top: `${board.y}%`, transformStyle: 'preserve-3d' }}>
                  <div 
                    className={`w-24 h-12 ${board.color} border-4 border-stone-800 flex items-center justify-center text-white font-black shadow-2xl`}
                    style={{
                      transform: 'rotateZ(35deg) rotateX(-55deg) translateZ(15px) translateY(-25px)',
                    }}
                  >
                    {board.brand}
                  </div>
                  {/* Billboard Legs */}
                  <div className="absolute w-1 h-6 bg-stone-800 left-4" style={{ transform: 'rotateZ(35deg) rotateX(-55deg) translateZ(0) translateY(-5px)' }} />
                  <div className="absolute w-1 h-6 bg-stone-800 right-4" style={{ transform: 'rotateZ(35deg) rotateX(-55deg) translateZ(0) translateY(-5px)' }} />
                </div>
              ))}
            </div>
          </div>

          {/* Selected Location Details Panel */}
          {selectedLoc && (
            <div className="absolute bottom-3 sm:bottom-6 inset-x-3 sm:inset-x-6 bg-stone-900/95 backdrop-blur-md rounded-2xl border border-stone-700 p-3.5 sm:p-5 shadow-2xl z-30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in slide-in-from-bottom-8">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <div className={`w-11 h-11 sm:w-14 sm:h-14 shrink-0 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl shadow-inner border border-stone-800 ${selectedLoc.color}`}>
                  {selectedLoc.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <h3 className="text-base sm:text-xl font-black text-white truncate">{selectedLoc.name}</h3>
                    <span className="px-2 py-0.5 bg-stone-800 rounded-md text-[10px] font-mono font-bold text-stone-400">
                      {selectedLoc.label}
                    </span>
                  </div>
                  <p className="text-stone-400 text-xs sm:text-sm mt-0.5 line-clamp-2">{selectedLoc.description}</p>
                </div>
              </div>
              
              <button
                onClick={handleRoute}
                className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 bg-amber-400 hover:bg-amber-500 text-stone-950 font-black font-['Bungee'] text-xs sm:text-sm rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 shrink-0"
              >
                <Navigation className="w-4 h-4 sm:w-5 sm:h-5" />
                DRIVE HERE
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}