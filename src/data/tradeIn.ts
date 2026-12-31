import type { TradeInCondition } from '../types.ts';

export interface TradeInDeviceModel {
  id: string;
  brand: string;
  name: string;
  category: 'smartphone' | 'smartwatch' | 'camera';
  baseValue: number; // BDT for flawless base storage with box
  storages: string[];
}

export const TRADE_IN_MODELS: TradeInDeviceModel[] = [
  { id: 'ip-15pm', brand: 'Apple', name: 'iPhone 15 Pro Max', category: 'smartphone', baseValue: 92000, storages: ['256GB', '512GB', '1TB'] },
  { id: 'ip-15p', brand: 'Apple', name: 'iPhone 15 Pro', category: 'smartphone', baseValue: 78000, storages: ['128GB', '256GB', '512GB'] },
  { id: 'ip-14pm', brand: 'Apple', name: 'iPhone 14 Pro Max', category: 'smartphone', baseValue: 70000, storages: ['128GB', '256GB', '512GB'] },
  { id: 'ip-13p', brand: 'Apple', name: 'iPhone 13 Pro', category: 'smartphone', baseValue: 48000, storages: ['128GB', '256GB', '512GB'] },
  { id: 'ip-13', brand: 'Apple', name: 'iPhone 13', category: 'smartphone', baseValue: 38000, storages: ['128GB', '256GB'] },
  { id: 'ip-12', brand: 'Apple', name: 'iPhone 12', category: 'smartphone', baseValue: 26000, storages: ['64GB', '128GB', '256GB'] },
  { id: 'ip-11', brand: 'Apple', name: 'iPhone 11', category: 'smartphone', baseValue: 20000, storages: ['64GB', '128GB'] },
  { id: 'sam-s24u', brand: 'Samsung', name: 'Galaxy S24 Ultra', category: 'smartphone', baseValue: 74000, storages: ['256GB', '512GB'] },
  { id: 'sam-s23u', brand: 'Samsung', name: 'Galaxy S23 Ultra', category: 'smartphone', baseValue: 56000, storages: ['256GB', '512GB'] },
  { id: 'sam-a54', brand: 'Samsung', name: 'Galaxy A54 5G', category: 'smartphone', baseValue: 18500, storages: ['128GB', '256GB'] },
  { id: 'xm-13t', brand: 'Xiaomi', name: 'Xiaomi 13T / Redmi Note 13 Pro', category: 'smartphone', baseValue: 16500, storages: ['128GB', '256GB'] },
  { id: 'op-11', brand: 'OnePlus', name: 'OnePlus 11 / Nord 3', category: 'smartphone', baseValue: 24000, storages: ['128GB', '256GB'] },
  { id: 'cam-gopro11', brand: 'Action Cam', name: 'GoPro Hero 11 / DJI Action 3', category: 'camera', baseValue: 19000, storages: ['Standard Kit', 'Creator Kit'] },
  { id: 'watch-aw8', brand: 'Smartwatch', name: 'Apple Watch Series 8 / Ultra', category: 'smartwatch', baseValue: 17000, storages: ['41mm/45mm', 'Ultra 49mm'] },
];

const CONDITION_MULTIPLIER: Record<TradeInCondition, number> = {
  flawless: 1.0,
  good: 0.85,
  fair: 0.68,
  cracked: 0.48,
};

const STORAGE_BONUS: Record<string, number> = {
  '64GB': 0,
  '128GB': 1500,
  '256GB': 3500,
  '512GB': 6500,
  '1TB': 10000,
  'Standard Kit': 0,
  'Creator Kit': 2500,
  '41mm/45mm': 0,
  'Ultra 49mm': 12000,
};

export function estimateTradeInValue(params: {
  modelId: string;
  storage: string;
  condition: TradeInCondition;
  batteryHealth: string;
  hasBox: boolean;
}): { min: number; max: number; deviceName: string } | null {
  const model = TRADE_IN_MODELS.find((m) => m.id === params.modelId);
  if (!model) return null;

  const base = model.baseValue + (STORAGE_BONUS[params.storage] || 0);
  const condFactor = CONDITION_MULTIPLIER[params.condition] ?? 0.7;
  const batteryFactor =
    params.batteryHealth === '90+'
      ? 1.0
      : params.batteryHealth === '80-89'
        ? 0.94
        : 0.84;
  const boxBonus = params.hasBox ? 1500 : 0;

  const mid = Math.max(2000, Math.round((base * condFactor * batteryFactor + boxBonus) / 500) * 500);
  const min = Math.max(1500, Math.round((mid * 0.92) / 500) * 500);
  const max = Math.round((mid * 1.06) / 500) * 500;

  return { min, max, deviceName: model.name };
}
