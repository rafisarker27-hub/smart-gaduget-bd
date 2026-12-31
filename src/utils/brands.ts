import { Product } from '../types';

export interface BrandDefinition {
  id: string;
  label: string;
  taglineBn: string;
  taglineEn: string;
  patterns: string[];
}

export const BRAND_DEFINITIONS: BrandDefinition[] = [
  { id: 'apple', label: 'Apple / iPhone', taglineBn: 'ব্যাক গ্লাস ও ম্যাগসেফ পার্টস', taglineEn: 'Back Glass & MagSafe Parts', patterns: ['iphone', 'apple', 'magsafe', 'airpods'] },
  { id: 'xiaomi', label: 'Xiaomi / Redmi', taglineBn: 'ফোন, ওয়াচ ও স্মার্ট গ্যাজেট', taglineEn: 'Phones, Watches & Tech', patterns: ['xiaomi', 'redmi', 'poco', 'mi '] },
  { id: 'samsung', label: 'Samsung', taglineBn: 'মোবাইল ও অ্যাক্সেসরিজ', taglineEn: 'Mobiles & Accessories', patterns: ['samsung', 'galaxy'] },
  { id: 'anker', label: 'Anker / Soundcore', taglineBn: 'চার্জার ও প্রিমিয়াম অডিও', taglineEn: 'Chargers & Audio', patterns: ['anker', 'soundcore'] },
  { id: 'baseus', label: 'Baseus', taglineBn: 'হাব, পাওয়ার ব্যাংক ও কেবল', taglineEn: 'Hubs, Power & Cables', patterns: ['baseus'] },
  { id: 'oraimo', label: 'Oraimo', taglineBn: 'ইয়ারবাডস ও ডেইলি গ্যাজেট', taglineEn: 'Earbuds & Daily Gear', patterns: ['oraimo'] },
  { id: 'joyroom', label: 'Joyroom / Hoco', taglineBn: 'কার মাউন্ট ও অডিও গ্যাজেট', taglineEn: 'Mounts & Audio', patterns: ['joyroom', 'hoco'] },
  { id: 'sony', label: 'Sony / JBL', taglineBn: 'বেস অডিও ও স্পিকার', taglineEn: 'Bass Audio & Speakers', patterns: ['sony', 'jbl'] },
  { id: 'amazfit', label: 'Amazfit / Haylou', taglineBn: 'স্মার্টওয়াচ ও ফিটনেস', taglineEn: 'Smartwatches & Fitness', patterns: ['amazfit', 'haylou', 'kieslect', 'colmi', 'mibro'] },
  { id: 'sjcam', label: 'SJCAM / DJI / Akaso', taglineBn: '৪কে অ্যাকশন ক্যামেরা', taglineEn: '4K Action Cameras', patterns: ['sjcam', 'dji', 'akaso', 'gopro', 'insta360', 'eken', 'action cam'] },
  { id: 'ugreen', label: 'UGREEN', taglineBn: 'হাব, অ্যাডাপ্টার ও কেবল', taglineEn: 'Hubs, Adapters & Cables', patterns: ['ugreen'] },
  { id: 'oneplus', label: 'OnePlus / Realme', taglineBn: 'ফাস্ট চার্জিং ও ইয়ারফোন', taglineEn: 'Fast Charge & Audio', patterns: ['oneplus', 'realme', 'oppo', 'vivo'] },
];

export function matchesBrand(product: Product, brandId: string): boolean {
  if (!brandId || brandId === 'all') return true;
  const def = BRAND_DEFINITIONS.find((b) => b.id === brandId);
  if (!def) return true;
  const hay = `${product.name} ${product.detailTitle} ${product.categoryLabelEn}`.toLowerCase();
  return def.patterns.some((pat) => hay.includes(pat));
}

export function getBrandSummaries(products: Product[]): Array<BrandDefinition & { count: number }> {
  return BRAND_DEFINITIONS.map((def) => ({
    ...def,
    count: products.filter((p) => matchesBrand(p, def.id)).length,
  })).filter((b) => b.count > 0);
}
