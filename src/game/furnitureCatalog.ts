export interface FurnitureCatalogItem {
  id: string;
  name: string;
  priceNaira: number;
  perk: string;
  category: 'SLEEP' | 'UTILITY' | 'COMFORT';
}

export const HOME_FURNITURE_CATALOG: FurnitureCatalogItem[] = [
  {
    id: 'mattress_foam',
    name: 'Vitafoam Floor Mattress',
    priceNaira: 45000,
    perk: 'Replaces thin floor mat · Sleep restores 88% Energy',
    category: 'SLEEP',
  },
  {
    id: 'bed_frame_wooden',
    name: 'Wooden Single Bed & Bedding',
    priceNaira: 120000,
    perk: 'Proper bed frame + pillows · Sleep restores 100% Energy',
    category: 'SLEEP',
  },
  {
    id: 'nightstand_lamp',
    name: 'Bedside Nightstand & Warm Lamp',
    priceNaira: 55000,
    perk: 'Warm bedside lighting & storage beside your mat/bed',
    category: 'COMFORT',
  },
  {
    id: 'standing_fan',
    name: 'OX Standing Pedestal Fan',
    priceNaira: 80000,
    perk: 'Beats Lagos heat · +10% bonus rest efficiency',
    category: 'UTILITY',
  },
  {
    id: 'lounge_rug_chair',
    name: 'Cozy Area Rug & Armchair',
    priceNaira: 95000,
    perk: 'Turns concrete corner into a warm sitting nook',
    category: 'COMFORT',
  },
  {
    id: 'wardrobe_cabinet',
    name: 'Twin-Door Wooden Wardrobe',
    priceNaira: 110000,
    perk: 'Keep fresh shirts pressed (+3 Street Cred after sleep)',
    category: 'COMFORT',
  },
  {
    id: 'mini_fridge_cooker',
    name: 'Camp Gas Cooker & Mini Fridge',
    priceNaira: 145000,
    perk: 'Unlocks Home Cooking (₦800 Indomie/Jollof) in your room!',
    category: 'UTILITY',
  },
  {
    id: 'tv_stand_console',
    name: '32" LED TV & Wooden Stand',
    priceNaira: 180000,
    perk: 'Unlocks Watch TV relaxation right inside your single room!',
    category: 'UTILITY',
  },
];
