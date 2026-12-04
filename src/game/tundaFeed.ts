export type TundaPostCategory =
  | 'CRIME & TRAFFIC'
  | 'TASK FORCE RAID'
  | 'STREET GIST'
  | 'FUEL WATCH'
  | 'PLAYER SPOTLIGHT';

export type TundaPostStatus =
  | 'BREAKING • LIVE'
  | 'SPOTTED'
  | 'HOT GIST'
  | 'VIRAL'
  | 'TRENDING';

export interface TundaComment {
  user: string;
  text: string;
}

export interface TundaPost {
  id: string;
  eventKey?: string;
  category: TundaPostCategory;
  statusBadge?: TundaPostStatus;
  location: string;
  timeLabel: string;
  title: string;
  content: string;
  comments: TundaComment[];
  baseLikes: number;
  isDynamic?: boolean;
  createdAt: number;
}

export interface TundaCategoryStyle {
  pillClass: string;
  accentTextClass: string;
}

export const getTundaCategoryStyles = (category: TundaPostCategory): TundaCategoryStyle => {
  switch (category) {
    case 'CRIME & TRAFFIC':
      return {
        pillClass: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
        accentTextClass: 'text-rose-300',
      };
    case 'TASK FORCE RAID':
      return {
        pillClass: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
        accentTextClass: 'text-sky-300',
      };
    case 'FUEL WATCH':
      return {
        pillClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
        accentTextClass: 'text-emerald-300',
      };
    case 'PLAYER SPOTLIGHT':
      return {
        pillClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
        accentTextClass: 'text-amber-300',
      };
    case 'STREET GIST':
    default:
      return {
        pillClass: 'bg-amber-400/15 text-amber-300 border-amber-400/35',
        accentTextClass: 'text-amber-300',
      };
  }
};

export const formatCompactCount = (count: number): string => {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (count >= 10_000) return `${(count / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return count.toLocaleString();
};

export const CURATED_LAGOS_GIST: TundaPost[] = [
  {
    id: 'curated-lastma-raid',
    category: 'TASK FORCE RAID',
    statusBadge: 'HOT GIST',
    location: 'Expressway Zone 2',
    timeLabel: '18m ago',
    title: 'LASTMA & Police Task Force impound 14 vehicles for curb loading outside bays!',
    content:
      'Joint Enforcement Command officers in cream and wine uniforms swept the expressway corridor this morning, towing Danfos picking up outside marked bus stops. Offenders face a strict ₦15,000 release fine at Zone 2 Yard.',
    comments: [
      { user: '@lastma_watcher', text: 'No drop passenger inside active lane today o, flatbed dey patrol!' },
      { user: '@danfo_pilot_01', text: 'Once you enter bus bay sharp-sharp, nobody go touch your motor.' },
    ],
    baseLikes: 19350,
    isDynamic: false,
    createdAt: 0,
  },
  {
    id: 'curated-vi-hold-up',
    category: 'CRIME & TRAFFIC',
    statusBadge: 'TRENDING',
    location: 'Victoria Island / Eko Hotel',
    timeLabel: '42m ago',
    title: 'Danfo driver brushes jaywalker near Eko Hotel roundabout as siren triggers chaos!',
    content:
      'Morning rush stalled for 25 minutes after a speeding bus clipped a commuter glued to his phone at the crossing. LASTMA patrol arrived immediately while witnesses argued over who had right of way.',
    comments: [
      { user: '@eko_sharp_guy', text: 'Two of them no well—pedestrian dey press TikTok, driver no check mirror!' },
    ],
    baseLikes: 24820,
    isDynamic: false,
    createdAt: 0,
  },
  {
    id: 'curated-fuel-scarcity',
    category: 'FUEL WATCH',
    statusBadge: 'TRENDING',
    location: 'Maryland / Ikeja Along',
    timeLabel: '1h ago',
    title: 'Fuel queues stretch down Maryland junction as pump price hits ₦950/litre!',
    content:
      'Commercial drivers are lining up three lanes deep outside Mobil stations amid fresh supply rumors. Union leaders warned commuters to carry exact change as base fares tick upward across Ikeja.',
    comments: [
      { user: '@poor_commuter', text: 'Abeg make conductor no start that "no change for ₦1,000" drama today!' },
      { user: '@jerrycan_king', text: 'Smart drivers don already top spare jerrycan for trunk.' },
    ],
    baseLikes: 42100,
    isDynamic: false,
    createdAt: 0,
  },
  {
    id: 'curated-oshodi-drama',
    category: 'STREET GIST',
    statusBadge: 'VIRAL',
    location: 'Oshodi Bus Stop',
    timeLabel: '2h ago',
    title: 'Agbero ticket scuffle blocks 3 Keke Maruwa tricycles over ₦100 loading levy!',
    content:
      'Tempers flared at the Oshodi curb when park boys clashed over morning ticket dues, briefly trapping three Keke riders trying to exit. One cheeky conductor allegedly vanished into the market with twelve fares.',
    comments: [
      { user: '@oshodi_lord', text: 'Normal Tuesday for Oshodi! If you blink twice, conductor don japa.' },
    ],
    baseLikes: 38510,
    isDynamic: false,
    createdAt: 0,
  },
  {
    id: 'curated-ojuelegba-change',
    category: 'STREET GIST',
    statusBadge: 'VIRAL',
    location: 'Ojuelegba Bridge',
    timeLabel: '4h ago',
    title: 'Passenger hops off moving Danfo over ₦200 change after 5km shouting match!',
    content:
      'A viral clip shows a determined rider chasing his conductor across Ojuelegba bridge until a crumpled ₦200 note flew out the window. Commuters cheered as he dusted his trousers and walked off smiling.',
    comments: [
      { user: '@funny_lagosian', text: 'Lagos no be for the weak! Every ₦200 matter for this economy.' },
    ],
    baseLikes: 55240,
    isDynamic: false,
    createdAt: 0,
  },
];
