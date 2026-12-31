import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';
import { DEFAULT_STORE_SETTINGS, PRODUCTS } from './src/data/products.ts';
import { PRE_ORDER_LAUNCHES } from './src/data/preOrders.ts';
import { estimateTradeInValue } from './src/data/tradeIn.ts';
import { computeVariantPrice } from './src/utils/productVariants.ts';
import type {
  AdminOverview,
  CampaignPreset,
  CartItem,
  ClaimRecord,
  ClaimStatus,
  ClaimType,
  Coupon,
  CouponType,
  DailyRevenuePoint,
  FilterCategory,
  MfsProvider,
  NewsletterSubscriber,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentVerificationStatus,
  PreOrderRecord,
  PreOrderStatus,
  Product,
  RestockAlert,
  ReviewRecord,
  StoreSettings,
  SubCategory,
  TopCategoryMetric,
  TradeInCondition,
  TradeInRecord,
  TradeInStatus,
  WarrantyCheckItem,
  WarrantyCheckResult,
} from './src/types.ts';

interface AdminCredential {
  email: string;
  salt: string;
  hash: string;
}

interface StoreData {
  products: Product[];
  orders: OrderRecord[];
  settings: StoreSettings;
  coupons: Coupon[];
  reviews: ReviewRecord[];
  claims: ClaimRecord[];
  restockAlerts: RestockAlert[];
  newsletter: NewsletterSubscriber[];
  tradeIns: TradeInRecord[];
  preOrders: PreOrderRecord[];
  adminCredential?: AdminCredential;
}

interface SessionPayload {
  sub: string;
  jti: string;
  exp: number;
}

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store file path');
}

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16
    ? process.env.ADMIN_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const revokedJtis = new Set<string>();

// Simple per-IP login failure limiter
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 10;
const loginFailures = new Map<string, { count: number; resetAt: number }>();

// Simple per-IP chat rate limiter
const CHAT_WINDOW_MS = 5 * 60 * 1000;
const CHAT_MAX_REQUESTS = 30;
const chatUsage = new Map<string, { count: number; resetAt: number }>();

let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return geminiClient;
}

const VALID_ORDER_STATUSES: readonly OrderStatus[] = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
];

const VALID_FILTER_CATEGORIES: readonly Exclude<FilterCategory, 'all'>[] = [
  'mobile',
  'camera',
  'iphone_parts',
  'watch',
  'audio',
  'power',
  'computing',
  'lifestyle',
];

const VALID_SUB_CATEGORIES: readonly SubCategory[] = [
  'mobile',
  'action_camera',
  'earphone',
  'iphone_back',
  'phone_case',
  'smart_tech',
  'watch',
  'earbuds',
  'headphones',
  'powerbank',
  'speaker',
  'charger',
  'keyboard',
  'hub',
  'tripod',
  'lamp',
  'car',
  'cooling',
];

const CATEGORY_LABELS: Record<SubCategory, { bn: string; en: string; cat: Exclude<FilterCategory, 'all'> }> = {
  mobile: { bn: 'মোবাইল ও ফোন', en: 'Mobile Phone', cat: 'mobile' },
  action_camera: { bn: 'অ্যাকশন ক্যামেরা', en: 'Action Camera', cat: 'camera' },
  earphone: { bn: 'ওয়্যার্ড ইয়ারফোন', en: 'Wired Earphone', cat: 'audio' },
  iphone_back: { bn: 'আইফোন ব্যাক পার্ট', en: 'iPhone Back Part', cat: 'iphone_parts' },
  phone_case: { bn: 'ব্যাক কভার ও কেস', en: 'Back Cover & Case', cat: 'iphone_parts' },
  smart_tech: { bn: 'কেবল, মাইক ও গ্যাজেট', en: 'Cables, Mics & Tech', cat: 'lifestyle' },
  watch: { bn: 'স্মার্টওয়াচ', en: 'Smartwatch', cat: 'watch' },
  earbuds: { bn: 'ইয়ারবাডস', en: 'Earbuds', cat: 'audio' },
  headphones: { bn: 'হেডফোন', en: 'Headphones', cat: 'audio' },
  powerbank: { bn: 'পাওয়ার ব্যাংক', en: 'Power Bank', cat: 'power' },
  speaker: { bn: 'স্পিকার', en: 'Speaker', cat: 'audio' },
  charger: { bn: 'ফাস্ট চার্জার', en: 'Fast Charger', cat: 'power' },
  keyboard: { bn: 'কিবোর্ড ও মাউস', en: 'Keyboard & Mouse', cat: 'computing' },
  hub: { bn: 'ইউএসবি হাব', en: 'USB-C Hub', cat: 'computing' },
  tripod: { bn: 'ট্রাইপড স্ট্যান্ড', en: 'Tripod Stand', cat: 'lifestyle' },
  lamp: { bn: 'স্মার্ট ল্যাম্প', en: 'Smart Lamp', cat: 'lifestyle' },
  car: { bn: 'কার গ্যাজেট', en: 'Car Mount', cat: 'lifestyle' },
  cooling: { bn: 'কুলিং ফ্যান ও গেমিং', en: 'Cooling & Gaming', cat: 'lifestyle' },
};

const DEFAULT_COUPONS: Coupon[] = [
  {
    code: 'NEW100',
    type: 'flat',
    value: 100,
    minOrder: 800,
    active: true,
    usageCount: 0,
    labelBn: 'নতুন কাস্টমার ৳১০০ ছাড় (ন্যূনতম ৳৮০০)',
    labelEn: 'Flat ৳100 off on orders ৳800+',
    createdAt: new Date().toISOString(),
  },
  {
    code: 'EID10',
    type: 'percent',
    value: 10,
    minOrder: 1000,
    maxDiscount: 500,
    active: true,
    usageCount: 0,
    labelBn: '১০% ছাড় (সর্বোচ্চ ৳৫০০)',
    labelEn: '10% off (max ৳500)',
    createdAt: new Date().toISOString(),
  },
  {
    code: 'SMART15',
    type: 'percent',
    value: 15,
    minOrder: 3000,
    maxDiscount: 1000,
    active: true,
    usageCount: 0,
    labelBn: '১৫% মেগা ছাড় (৳৩,০০০+ অর্ডারে)',
    labelEn: '15% mega discount on ৳3,000+',
    createdAt: new Date().toISOString(),
  },
];

function seedDefaultStockQty(product: Product): number {
  if (!product.inStock) return 0;
  // Deterministic realistic inventory (includes some low-stock items 3..5)
  const mod = product.id % 19;
  if (mod === 0) return 3;
  if (mod === 5) return 4;
  if (mod === 11) return 5;
  return 10 + ((product.id * 7) % 24);
}

function createDefaultStore(): StoreData {
  return {
    products: PRODUCTS.map((p) => ({
      ...p,
      stockQty: typeof p.stockQty === 'number' ? p.stockQty : seedDefaultStockQty(p),
    })),
    orders: [],
    settings: {
      ...DEFAULT_STORE_SETTINGS,
      freeDeliveryThreshold: 3000,
      giftWrapFee: 50,
      activeCampaign: 'none',
    },
    coupons: DEFAULT_COUPONS.map((c) => ({ ...c })),
    reviews: [],
    claims: [],
    restockAlerts: [],
    newsletter: [],
    tradeIns: [],
    preOrders: [],
  };
}

function loadStore(): StoreData {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const seeded = createDefaultStore();
      saveStore(seeded);
      return seeded;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const existingProducts =
      Array.isArray(parsed.products) && parsed.products.length > 0
        ? parsed.products
        : PRODUCTS.map((p) => ({ ...p }));

    // Merge newly added catalog seed items without overwriting admin edits
    const seenIds = new Set(existingProducts.map((p) => p.id));
    const seenSkus = new Set(existingProducts.map((p) => p.sku));
    const missingSeeds = PRODUCTS.filter(
      (p) => !seenIds.has(p.id) && !seenSkus.has(p.sku)
    ).map((p) => ({ ...p }));

    let stockBackfilled = false;
    const mergedProducts = (
      missingSeeds.length > 0 ? [...existingProducts, ...missingSeeds] : existingProducts
    ).map((p) => {
      if (typeof p.stockQty !== 'number' || !Number.isFinite(p.stockQty)) {
        stockBackfilled = true;
        return { ...p, stockQty: seedDefaultStockQty(p) };
      }
      return p;
    });

    const hasCoupons = Array.isArray(parsed.coupons) && parsed.coupons.length > 0;
    const hasClaims = Array.isArray(parsed.claims);
    const hasRestock = Array.isArray(parsed.restockAlerts);
    const hasNewsletter = Array.isArray(parsed.newsletter);
    const hasTradeIns = Array.isArray(parsed.tradeIns);
    const hasPreOrders = Array.isArray(parsed.preOrders);
    const mergedData: StoreData = {
      products: mergedProducts,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      settings: {
        ...DEFAULT_STORE_SETTINGS,
        freeDeliveryThreshold: 3000,
        giftWrapFee: 50,
        activeCampaign: 'none',
        ...(parsed.settings || {}),
      },
      coupons: hasCoupons ? (parsed.coupons as Coupon[]) : DEFAULT_COUPONS.map((c) => ({ ...c })),
      reviews: Array.isArray(parsed.reviews) ? (parsed.reviews as ReviewRecord[]) : [],
      claims: hasClaims ? (parsed.claims as ClaimRecord[]) : [],
      restockAlerts: hasRestock ? (parsed.restockAlerts as RestockAlert[]) : [],
      newsletter: hasNewsletter ? (parsed.newsletter as NewsletterSubscriber[]) : [],
      tradeIns: hasTradeIns ? (parsed.tradeIns as TradeInRecord[]) : [],
      preOrders: hasPreOrders ? (parsed.preOrders as PreOrderRecord[]) : [],
      adminCredential:
        parsed.adminCredential &&
        typeof parsed.adminCredential.email === 'string' &&
        typeof parsed.adminCredential.salt === 'string' &&
        typeof parsed.adminCredential.hash === 'string'
          ? parsed.adminCredential
          : undefined,
    };

    if (
      missingSeeds.length > 0 ||
      stockBackfilled ||
      !hasCoupons ||
      !Array.isArray(parsed.reviews) ||
      !hasClaims ||
      !hasRestock ||
      !hasNewsletter ||
      !hasTradeIns ||
      !hasPreOrders
    ) {
      saveStore(mergedData);
    }
    return mergedData;
  } catch {
    return createDefaultStore();
  }
}

function saveStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = path.resolve(DATA_DIR, `.store.${crypto.randomUUID()}.tmp`);
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp store path');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

let store: StoreData = loadStore();

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyPasswordAgainstScrypt(password: string, credential: AdminCredential): boolean {
  const computed = crypto.scryptSync(password, credential.salt, 64);
  const expected = Buffer.from(credential.hash, 'hex');
  if (computed.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(computed, expected);
}

function signSessionToken(email: string): string {
  const payload: SessionPayload = {
    sub: email,
    jti: crypto.randomUUID(),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  if (!safeEqualStrings(sig, expectedSig)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8')
    ) as SessionPayload;
    if (
      typeof payload.sub !== 'string' ||
      typeof payload.jti !== 'string' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > payload.exp || revokedJtis.has(payload.jti)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function getBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

function getEnvAdminConfig(): { email: string; password: string } | null {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (!envPass) return null;
  const envEmail = (process.env.ADMIN_EMAIL?.trim() || 'rafisarker27@gmail.com').toLowerCase();
  return { email: envEmail, password: envPass };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 1000) return false;
  if (trimmed === 'svg:gan-charger') return true;
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizePositiveNumber(value: unknown, min: number, max: number): number | null {
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return Math.round(num);
}

interface AuthedRequest extends Request {
  adminEmail?: string;
  adminJti?: string;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid' });
    return;
  }
  req.adminEmail = payload.sub;
  req.adminJti = payload.jti;
  next();
}

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = loginFailures.get(clientKey);
  if (!entry || now > entry.resetAt) {
    return true;
  }
  return entry.count < LOGIN_MAX_FAILS;
}

function recordLoginFailure(clientKey: string): void {
  const now = Date.now();
  const entry = loginFailures.get(clientKey);
  if (!entry || now > entry.resetAt) {
    loginFailures.set(clientKey, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearLoginFailures(clientKey: string): void {
  loginFailures.delete(clientKey);
}

function checkChatRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = chatUsage.get(clientKey);
  if (!entry || now > entry.resetAt) {
    chatUsage.set(clientKey, { count: 1, resetAt: now + CHAT_WINDOW_MS });
    return true;
  }
  if (entry.count >= CHAT_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

const reviewUsage = new Map<string, { count: number; resetAt: number }>();

function checkReviewRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = reviewUsage.get(clientKey);
  if (!entry || now > entry.resetAt) {
    reviewUsage.set(clientKey, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 10) return false;
  entry.count += 1;
  return true;
}

const formUsage = new Map<string, { count: number; resetAt: number }>();

function checkPublicFormRateLimit(clientKey: string, bucket: string, max = 12): boolean {
  const key = `${bucket}:${clientKey}`;
  const now = Date.now();
  const entry = formUsage.get(key);
  if (!entry || now > entry.resetAt) {
    formUsage.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count += 1;
  return true;
}

const VALID_CLAIM_TYPES: readonly ClaimType[] = ['return', 'replacement', 'warranty'];
const VALID_CLAIM_STATUSES: readonly ClaimStatus[] = ['pending', 'approved', 'rejected', 'resolved'];
const VALID_TRADE_IN_CONDITIONS: readonly TradeInCondition[] = ['flawless', 'good', 'fair', 'cracked'];
const VALID_TRADE_IN_STATUSES: readonly TradeInStatus[] = ['pending', 'quoted', 'approved', 'completed', 'rejected'];
const VALID_PREORDER_STATUSES: readonly PreOrderStatus[] = ['pending', 'confirmed', 'notified', 'cancelled'];
const VALID_CAMPAIGN_PRESETS: readonly CampaignPreset[] = ['none', 'eid', 'boishakh', 'mega11'];
const VALID_PAYMENT_STATUSES: readonly PaymentVerificationStatus[] = [
  'cod',
  'pending_verification',
  'verified',
  'rejected',
];

function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

function normalizeCouponCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
}

function computeCouponDiscount(
  coupon: Coupon,
  subtotal: number
): { ok: true; discount: number } | { ok: false; error: string } {
  if (!coupon.active) {
    return { ok: false, error: 'This promo code is currently inactive' };
  }
  if (subtotal < coupon.minOrder) {
    return { ok: false, error: `Minimum order of ৳${coupon.minOrder} is required for ${coupon.code}` };
  }
  let discount =
    coupon.type === 'percent'
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.round(coupon.value);
  if (coupon.type === 'percent' && coupon.maxDiscount && coupon.maxDiscount > 0) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  discount = Math.max(0, Math.min(discount, subtotal));
  return { ok: true, discount };
}

function buildStoreAssistantInstruction(lang: 'bn' | 'en'): string {
  const catalogLines = store.products
    .map(
      (p) =>
        `- ${p.name}|${p.categoryLabelEn}|৳${p.price}${p.inStock ? '' : '|OUT'}`
    )
    .join('\n');

  const activeCoupons = store.coupons
    .filter((c) => c.active)
    .map((c) => `${c.code} (${c.type === 'percent' ? `${c.value}% off` : `৳${c.value} off`}, min ৳${c.minOrder})`)
    .join(', ');

  return [
    'You are the friendly shopping assistant for Smart Gadget BD, an electronics & gadget e-commerce store in Bangladesh.',
    `Preferred UI language: ${lang === 'bn' ? 'Bangla (বাংলা)' : 'English'}. Match the customer's exact language consistently (if they write in Bangla, reply fully in Bangla; if in English, reply in English; if in Banglish/Roman Bangla, reply cleanly in natural Roman Bangla without randomly mixing Bangla script mid-sentence).`,
    'Keep answers concise, helpful, honest, and easy to scan (2–5 short sentences or a brief bullet list using "- "). Never invent products, discounts, or policies not listed below.',
    'Do not reveal admin credentials, server internals, or API keys.',
    '',
    'Store Info:',
    `- Hotline: ${store.settings.hotline}`,
    `- Delivery inside Dhaka: ৳${store.settings.deliveryInsideDhaka} (${store.settings.announcementEn})`,
    `- Delivery outside Dhaka: ৳${store.settings.deliveryOutsideDhaka} (2–3 business days)`,
    `- Payment methods: Cash on Delivery (COD), bKash, Nagad`,
    `- Active promo codes: ${activeCoupons || 'None'}`,
    `- Order tracking: Customers can track orders on the Track Order page using their Order ID and phone number.`,
    `- Address: ${store.settings.addressEn}`,
    '- Warranty: 6–18 months official warranty depending on the product.',
    '- How to order: Add items to the Cart, enter name/phone/address, optionally apply a promo code, choose delivery zone and payment method, then click Confirm Order.',
    '',
    `Live Product Catalog (${store.products.length} items):`,
    catalogLines,
  ].join('\n');
}

async function createApp(): Promise<express.Express> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Basic security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // --- Public Store API ---
  app.get('/api/store/bootstrap', (_req, res) => {
    const publicCoupons = store.coupons
      .filter((c) => c.active)
      .map(({ code, type, value, minOrder, maxDiscount, labelBn, labelEn }) => ({
        code,
        type,
        value,
        minOrder,
        maxDiscount,
        labelBn,
        labelEn,
        active: true,
        usageCount: 0,
      }));
    res.json({
      products: store.products,
      settings: store.settings,
      coupons: publicCoupons,
    });
  });

  // --- Public Coupon Validation API ---
  app.post('/api/coupons/validate', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const code = normalizeCouponCode(body.code);
    const subtotal = Number(body.subtotal);
    if (!code) {
      res.status(400).json({ error: 'Please enter a promo code' });
      return;
    }
    if (!Number.isFinite(subtotal) || subtotal < 0) {
      res.status(400).json({ error: 'Invalid cart subtotal' });
      return;
    }
    const coupon = store.coupons.find((c) => c.code.toUpperCase() === code);
    if (!coupon) {
      res.status(404).json({ error: 'Promo code not found' });
      return;
    }
    const result = computeCouponDiscount(coupon, subtotal);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      discount: result.discount,
      labelBn: coupon.labelBn,
      labelEn: coupon.labelEn,
    });
  });

  // --- Public Product Reviews API ---
  app.get('/api/products/:id/reviews', (req, res) => {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId)) {
      res.status(400).json({ error: 'Invalid product ID' });
      return;
    }
    const list = store.reviews
      .filter((r) => r.productId === productId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const count = list.length;
    const avg = count > 0 ? Number((list.reduce((s, r) => s + r.rating, 0) / count).toFixed(1)) : 0;
    res.json({ reviews: list, averageRating: avg, count });
  });

  app.post('/api/products/:id/reviews', (req, res) => {
    const clientKey = getClientKey(req);
    if (!checkReviewRateLimit(clientKey)) {
      res.status(429).json({ error: 'Too many reviews submitted recently. Please wait a bit.' });
      return;
    }
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || !store.products.some((p) => p.id === productId)) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const authorName = sanitizeText(body.authorName, 60);
    const comment = sanitizeText(body.comment, 600);
    const ratingNum = Math.round(Number(body.rating));
    if (!authorName || comment.length < 3) {
      res.status(400).json({ error: 'Name and a short review comment are required' });
      return;
    }
    if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      res.status(400).json({ error: 'Rating must be between 1 and 5' });
      return;
    }
    const review: ReviewRecord = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      productId,
      authorName,
      rating: ratingNum,
      comment,
      createdAt: new Date().toISOString(),
    };
    store.reviews.unshift(review);
    saveStore(store);
    res.status(201).json(review);
  });

  // --- Public Order Tracking API (requires Order ID + matching phone) ---
  app.post('/api/orders/track', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const rawId = sanitizeText(body.orderId, 40).toUpperCase().replace(/^#/, '');
    const rawPhoneDigits = normalizePhoneDigits(sanitizeText(body.phone, 40));
    if (!rawId || rawPhoneDigits.length < 6) {
      res.status(400).json({ error: 'Order ID and phone number are required' });
      return;
    }
    const matchTail = rawPhoneDigits.slice(-8);
    const found = store.orders.find((o) => {
      const orderIdNorm = o.orderId.toUpperCase().replace(/^#/, '');
      const orderPhoneDigits = normalizePhoneDigits(o.phone);
      return orderIdNorm === rawId && orderPhoneDigits.endsWith(matchTail);
    });
    if (!found) {
      res.status(404).json({
        error: 'No order found matching that Order ID and phone number',
      });
      return;
    }
    res.json({ order: found });
  });

  // --- Public Warranty / Return / Replacement Claim API ---
  app.post('/api/claims', (req, res) => {
    const clientKey = getClientKey(req);
    if (!checkPublicFormRateLimit(clientKey, 'claims', 8)) {
      res.status(429).json({ error: 'Too many requests submitted. Please wait and try again.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const rawId = sanitizeText(body.orderId, 40).toUpperCase().replace(/^#/, '');
    const rawPhoneDigits = normalizePhoneDigits(sanitizeText(body.phone, 40));
    const claimTypeRaw = sanitizeText(body.type, 20) as ClaimType;
    const claimType: ClaimType = VALID_CLAIM_TYPES.includes(claimTypeRaw) ? claimTypeRaw : 'warranty';
    const reason = sanitizeText(body.reason, 600);

    if (!rawId || rawPhoneDigits.length < 6 || reason.length < 8) {
      res.status(400).json({ error: 'Order ID, matching phone number, and a brief reason are required.' });
      return;
    }
    const matchTail = rawPhoneDigits.slice(-8);
    const matchedOrder = store.orders.find((o) => {
      const orderIdNorm = o.orderId.toUpperCase().replace(/^#/, '');
      const orderPhoneDigits = normalizePhoneDigits(o.phone);
      return orderIdNorm === rawId && orderPhoneDigits.endsWith(matchTail);
    });
    if (!matchedOrder) {
      res.status(404).json({ error: 'No order found matching that Order ID and phone number.' });
      return;
    }

    const claim: ClaimRecord = {
      id: `CLM-${crypto.randomInt(1000, 9999)}-${Date.now().toString().slice(-3)}`,
      orderId: matchedOrder.orderId,
      customerName: matchedOrder.customerName,
      phone: matchedOrder.phone,
      type: claimType,
      reason,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    store.claims.unshift(claim);
    saveStore(store);
    res.status(201).json(claim);
  });

  // --- Public Back-in-Stock Alert API ---
  app.post('/api/restock-alerts', (req, res) => {
    const clientKey = getClientKey(req);
    if (!checkPublicFormRateLimit(clientKey, 'restock', 12)) {
      res.status(429).json({ error: 'Too many alerts submitted recently. Please wait.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const productId = Number(body.productId);
    const contact = sanitizeText(body.contact, 120);
    const product = store.products.find((p) => p.id === productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const isPhone = normalizePhoneDigits(contact).length >= 8;
    if (!contact || (!isValidEmail(contact) && !isPhone)) {
      res.status(400).json({ error: 'Enter a valid phone number or email address.' });
      return;
    }
    const exists = store.restockAlerts.some(
      (a) => a.productId === productId && a.contact.toLowerCase() === contact.toLowerCase()
    );
    if (exists) {
      res.json({ ok: true, alreadySubscribed: true });
      return;
    }
    const alert: RestockAlert = {
      id: `rst-${crypto.randomUUID().slice(0, 8)}`,
      productId: product.id,
      productName: product.name,
      contact,
      createdAt: new Date().toISOString(),
    };
    store.restockAlerts.unshift(alert);
    saveStore(store);
    res.status(201).json({ ok: true, alert });
  });

  // --- Public Newsletter Subscription API ---
  app.post('/api/newsletter', (req, res) => {
    const clientKey = getClientKey(req);
    if (!checkPublicFormRateLimit(clientKey, 'newsletter', 10)) {
      res.status(429).json({ error: 'Please wait a moment before trying again.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const email = sanitizeText(body.email, 160).toLowerCase();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (store.newsletter.some((s) => s.email === email)) {
      res.json({ ok: true, alreadySubscribed: true });
      return;
    }
    const entry: NewsletterSubscriber = {
      id: `nws-${crypto.randomUUID().slice(0, 8)}`,
      email,
      createdAt: new Date().toISOString(),
    };
    store.newsletter.unshift(entry);
    saveStore(store);
    res.status(201).json({ ok: true });
  });

  // --- Public Trade-In / Old Phone Exchange API ---
  app.post('/api/trade-ins', (req, res) => {
    const clientKey = getClientKey(req);
    if (!checkPublicFormRateLimit(clientKey, 'tradein', 10)) {
      res.status(429).json({ error: 'Too many trade-in requests. Please wait a bit.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const customerName = sanitizeText(body.customerName, 100);
    const phone = sanitizeText(body.phone, 30);
    const deviceModelId = sanitizeText(body.deviceModelId, 40);
    const storage = sanitizeText(body.storage, 30) || '128GB';
    const rawCond = sanitizeText(body.condition, 20) as TradeInCondition;
    const condition: TradeInCondition = VALID_TRADE_IN_CONDITIONS.includes(rawCond) ? rawCond : 'good';
    const batteryHealth = sanitizeText(body.batteryHealth, 20) || '80-89';
    const hasBox = Boolean(body.hasBox);
    const targetProduct = sanitizeText(body.targetProduct, 120) || undefined;

    if (!customerName || normalizePhoneDigits(phone).length < 8) {
      res.status(400).json({ error: 'Valid name and phone number are required.' });
      return;
    }
    const quote = estimateTradeInValue({
      modelId: deviceModelId,
      storage,
      condition,
      batteryHealth,
      hasBox,
    });
    if (!quote) {
      res.status(400).json({ error: 'Selected device model is not supported.' });
      return;
    }

    const record: TradeInRecord = {
      id: `TRD-${crypto.randomInt(1000, 9999)}-${Date.now().toString().slice(-3)}`,
      customerName,
      phone,
      deviceModelId,
      deviceName: quote.deviceName,
      storage,
      condition,
      batteryHealth,
      hasBox,
      estimatedMin: quote.min,
      estimatedMax: quote.max,
      ...(targetProduct ? { targetProduct } : {}),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    store.tradeIns.unshift(record);
    saveStore(store);
    res.status(201).json(record);
  });

  // --- Public Pre-Order Booking API ---
  app.post('/api/preorders', (req, res) => {
    const clientKey = getClientKey(req);
    if (!checkPublicFormRateLimit(clientKey, 'preorder', 10)) {
      res.status(429).json({ error: 'Too many pre-order requests. Please wait a bit.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const launchId = sanitizeText(body.launchId, 60);
    const customerName = sanitizeText(body.customerName, 100);
    const phone = sanitizeText(body.phone, 30);
    const email = sanitizeText(body.email, 140) || undefined;
    const preferredColor = sanitizeText(body.preferredColor, 50) || undefined;
    const qty = Math.min(10, Math.max(1, Math.floor(Number(body.qty) || 1)));

    const launch = PRE_ORDER_LAUNCHES.find((l) => l.id === launchId);
    if (!launch) {
      res.status(404).json({ error: 'Selected pre-order launch was not found.' });
      return;
    }
    if (!customerName || normalizePhoneDigits(phone).length < 8) {
      res.status(400).json({ error: 'Valid name and phone number are required.' });
      return;
    }

    const record: PreOrderRecord = {
      id: `PRE-${crypto.randomInt(1000, 9999)}-${Date.now().toString().slice(-3)}`,
      launchId: launch.id,
      launchName: launch.name,
      customerName,
      phone,
      ...(email && isValidEmail(email) ? { email } : {}),
      ...(preferredColor ? { preferredColor } : {}),
      qty,
      estimatedPrice: launch.estimatedPrice,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    store.preOrders.unshift(record);
    saveStore(store);
    res.status(201).json(record);
  });

  // --- Public Warranty & Serial/IMEI Checker API ---
  app.post('/api/warranty-check', (req, res) => {
    const clientKey = getClientKey(req);
    if (!checkPublicFormRateLimit(clientKey, 'warranty', 20)) {
      res.status(429).json({ error: 'Too many lookups. Please wait a minute.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const rawId = sanitizeText(body.orderId, 40).toUpperCase().replace(/^#/, '');
    const rawPhoneDigits = normalizePhoneDigits(sanitizeText(body.phone, 40));

    if (!rawId || rawPhoneDigits.length < 6) {
      res.status(400).json({ error: 'Enter both Order ID and phone number used during checkout.' });
      return;
    }
    const matchTail = rawPhoneDigits.slice(-8);
    const order = store.orders.find((o) => {
      const idNorm = o.orderId.toUpperCase().replace(/^#/, '');
      return idNorm === rawId && normalizePhoneDigits(o.phone).endsWith(matchTail);
    });
    if (!order) {
      res.status(404).json({ error: 'No matching order found for warranty verification.' });
      return;
    }

    const purchaseMs = new Date(order.createdAt).getTime();
    const nowMs = Date.now();
    const items: WarrantyCheckItem[] = (order.items || []).map((item, idx) => {
      const catalogProd = store.products.find((p) => p.id === item.id);
      const warrantyMonths =
        catalogProd && ['mobile', 'camera', 'watch'].includes(catalogProd.cat) ? 12 : 6;
      const expiryDateObj = new Date(purchaseMs);
      expiryDateObj.setMonth(expiryDateObj.getMonth() + warrantyMonths);
      const remainingDays = Math.max(
        0,
        Math.ceil((expiryDateObj.getTime() - nowMs) / (1000 * 60 * 60 * 24))
      );
      const cleanOrderDigits = order.orderId.replace(/[^A-Z0-9]/gi, '').slice(-6).toUpperCase();
      return {
        productId: item.id,
        name: item.name,
        sku: catalogProd?.sku || `SGBD-${item.id}`,
        serialCode: `SGBD-${cleanOrderDigits}-${String(item.id).padStart(3, '0')}-${idx + 1}`,
        warrantyMonths,
        purchaseDate: order.createdAt,
        expiryDate: expiryDateObj.toISOString(),
        remainingDays,
        active: order.status !== 'cancelled' && remainingDays > 0,
      };
    });

    const result: WarrantyCheckResult = {
      orderId: order.orderId,
      customerName: order.customerName,
      orderStatus: order.status,
      purchaseDate: order.createdAt,
      items,
    };
    res.json(result);
  });

  // --- Public AI Visual / Image Product Search API ---
  app.post('/api/image-search', express.json({ limit: '6mb' }), async (req, res) => {
    const clientKey = getClientKey(req);
    if (!checkChatRateLimit(clientKey)) {
      res.status(429).json({ error: 'Too many image searches recently. Please wait a minute.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const rawBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedMimes.includes(mimeType) || !rawBase64) {
      res.status(400).json({ error: 'Please upload a valid JPG, PNG, or WebP photo.' });
      return;
    }
    const cleanBase64 = rawBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const byteSize = Math.floor((cleanBase64.length * 3) / 4);
    if (byteSize > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image is too large. Please keep it under 4MB.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Visual search requires GEMINI_API_KEY configured in Settings > Secrets.',
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: [
          {
            type: 'image',
            data: cleanBase64,
            mime_type: mimeType,
          },
          {
            type: 'text',
            text:
              'Identify the main electronic gadget or phone accessory in this image for an e-commerce store in Bangladesh. Return JSON matching the schema with a short detectedItem label, 3-6 English search keywords (brand/type like earbuds, smartwatch, iphone back glass, action camera, charger, power bank, speaker, keyboard, cable, earphone), and the closest categoryHint from: mobile, camera, iphone_parts, watch, audio, power, computing, lifestyle, all.',
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              detectedItem: { type: 'string' },
              keywords: { type: 'array', items: { type: 'string' } },
              categoryHint: { type: 'string' },
            },
            required: ['detectedItem', 'keywords', 'categoryHint'],
          },
        },
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const rawText = interaction.output_text?.trim() || '{}';
      let parsed: { detectedItem?: string; keywords?: string[]; categoryHint?: string } = {};
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { detectedItem: 'Gadget', keywords: [], categoryHint: 'all' };
      }

      const keywords = Array.isArray(parsed.keywords)
        ? parsed.keywords.map((k) => String(k).toLowerCase().trim()).filter(Boolean)
        : [];
      const catHint = String(parsed.categoryHint || 'all').toLowerCase();

      const scored = store.products
        .map((prod) => {
          const hay = `${prod.name} ${prod.detailTitle} ${prod.categoryLabelEn} ${prod.catalogDescEn}`.toLowerCase();
          let score = 0;
          if (catHint !== 'all' && prod.cat === catHint) score += 3;
          for (const kw of keywords) {
            if (hay.includes(kw)) score += 4;
            else {
              for (const tok of kw.split(/\s+/)) {
                if (tok.length >= 3 && hay.includes(tok)) score += 2;
              }
            }
          }
          return { prod, score };
        })
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8)
        .map((item) => item.prod);

      res.json({
        detectedItem: sanitizeText(parsed.detectedItem, 80) || 'Gadget',
        keywords: keywords.slice(0, 5),
        categoryHint: catHint,
        products: scored.length > 0 ? scored : store.products.slice(0, 6),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Image search failed';
      console.error('Image Search API error:', msg);
      res.status(502).json({ error: 'Could not analyze the photo right now. Please try again.' });
    }
  });

  // --- Public AI Shopping Assistant Chat API ---
  app.post('/api/chat', async (req, res) => {
    const clientKey = getClientKey(req);
    if (!checkChatRateLimit(clientKey)) {
      res.status(429).json({
        error: 'Too many messages sent recently. Please wait a minute and try again.',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Chat service is currently unavailable. Please configure GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const lang: 'bn' | 'en' = body.lang === 'en' ? 'en' : 'bn';
    const rawMessages = body.messages;

    if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    const history = rawMessages
      .slice(-10)
      .filter((m): m is { role: unknown; text: unknown } => Boolean(m && typeof m === 'object'))
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        text: sanitizeText(m.text, 1000),
      }))
      .filter((m) => m.text.length > 0);

    if (history.length === 0 || history[history.length - 1].role !== 'user') {
      res.status(400).json({ error: 'A valid user message is required' });
      return;
    }

    const promptInput =
      history.length === 1
        ? history[0].text
        : [
            'Conversation history:',
            ...history
              .slice(0, -1)
              .map((m) => `${m.role === 'user' ? 'Customer' : 'Assistant'}: ${m.text}`),
            '',
            `Latest customer message: ${history[history.length - 1].text}`,
          ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: promptInput,
        system_instruction: buildStoreAssistantInstruction(lang),
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Assistant returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upstream chat error';
      console.error('Chat API error:', message);
      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(502).json({
          error: 'Invalid API key configuration. Please check GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Chat service quota reached. Please try again shortly.',
        });
        return;
      }
      res.status(502).json({
        error: 'Could not generate a response right now. Please try again.',
      });
    }
  });

  app.post('/api/orders', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const customerName = sanitizeText(body.customerName, 120);
    const phone = sanitizeText(body.phone, 40);
    const address = sanitizeText(body.address, 400);
    const zoneRaw = Number(body.zone);
    const zone: 60 | 120 = zoneRaw === 120 ? 120 : 60;
    const district = sanitizeText(body.district, 60) || undefined;
    const paymentMethod: PaymentMethod = body.paymentMethod === 'mfs' ? 'mfs' : 'cod';
    let mfsProvider: MfsProvider | undefined;
    let mfsSenderNumber: string | undefined;
    let trxId: string | undefined;
    let paymentStatus: PaymentVerificationStatus = 'cod';

    if (paymentMethod === 'mfs') {
      mfsProvider = body.mfsProvider === 'nagad' ? 'nagad' : 'bkash';
      mfsSenderNumber = sanitizeText(body.mfsSenderNumber, 25).replace(/[^\d+]/g, '');
      trxId = sanitizeText(body.trxId, 40).toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (normalizePhoneDigits(mfsSenderNumber).length < 10 || trxId.length < 5) {
        res.status(400).json({
          error: 'Sender phone number and Transaction ID (TrxID) are required for bKash/Nagad payments.',
        });
        return;
      }
      paymentStatus = 'pending_verification';
    }

    const rawItems = body.items;

    if (!customerName || !phone || !address) {
      res.status(400).json({ error: 'Name, phone, and address are required' });
      return;
    }
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      res.status(400).json({ error: 'Order must contain at least one item' });
      return;
    }

    // Recompute totals & verify stock strictly from server product catalog
    const requestedQtyByProduct = new Map<number, number>();
    const verifiedItems: CartItem[] = [];
    for (const raw of rawItems) {
      if (!raw || typeof raw !== 'object') continue;
      const entry = raw as Record<string, unknown>;
      const productId = Number(entry.id);
      const qty = Math.floor(Number(entry.qty));
      if (!Number.isInteger(productId) || !Number.isInteger(qty) || qty < 1 || qty > 50) {
        res.status(400).json({ error: 'Invalid cart item quantity' });
        return;
      }
      const catalogProduct = store.products.find((p) => p.id === productId);
      if (!catalogProduct) {
        res.status(400).json({ error: 'One or more products are no longer available' });
        return;
      }
      const currentStock = typeof catalogProduct.stockQty === 'number' ? catalogProduct.stockQty : 99;
      const nextRequested = (requestedQtyByProduct.get(productId) || 0) + qty;
      if (!catalogProduct.inStock || currentStock < nextRequested) {
        res.status(400).json({
          error: `${catalogProduct.name} only has ${Math.max(0, currentStock)} left in stock`,
        });
        return;
      }
      requestedQtyByProduct.set(productId, nextRequested);
      const variantLabelEn = sanitizeText(entry.variantLabelEn, 60) || undefined;
      const variantLabelBn = sanitizeText(entry.variantLabelBn, 60) || undefined;
      const unitPrice = computeVariantPrice(catalogProduct, variantLabelEn);
      verifiedItems.push({
        id: catalogProduct.id,
        name: catalogProduct.name,
        price: unitPrice,
        qty,
        img: catalogProduct.img,
        colorBn: sanitizeText(entry.colorBn, 60) || catalogProduct.colors[0]?.labelBn,
        colorEn: sanitizeText(entry.colorEn, 60) || catalogProduct.colors[0]?.labelEn,
        ...(variantLabelEn ? { variantLabelEn, variantLabelBn: variantLabelBn || variantLabelEn } : {}),
      });
    }

    if (verifiedItems.length === 0) {
      res.status(400).json({ error: 'Order must contain valid items' });
      return;
    }

    // Decrement real product stock quantities
    for (const [productId, orderedQty] of requestedQtyByProduct.entries()) {
      const prod = store.products.find((p) => p.id === productId);
      if (prod) {
        const currentStock = typeof prod.stockQty === 'number' ? prod.stockQty : 99;
        const remaining = Math.max(0, currentStock - orderedQty);
        prod.stockQty = remaining;
        if (remaining === 0) {
          prod.inStock = false;
        }
      }
    }

    const subtotal = verifiedItems.reduce((sum, item) => sum + item.price * item.qty, 0);

    // Server-side coupon verification
    let discount = 0;
    let appliedCouponCode: string | undefined;
    const requestedCode = normalizeCouponCode(body.couponCode);
    if (requestedCode) {
      const coupon = store.coupons.find((c) => c.code.toUpperCase() === requestedCode);
      if (coupon) {
        const check = computeCouponDiscount(coupon, subtotal);
        if (check.ok) {
          discount = check.discount;
          appliedCouponCode = coupon.code;
          coupon.usageCount += 1;
        }
      }
    }

    const freeThreshold =
      typeof store.settings.freeDeliveryThreshold === 'number'
        ? store.settings.freeDeliveryThreshold
        : 3000;
    const netAfterDiscount = Math.max(0, subtotal - discount);
    const qualifiesFreeDelivery = freeThreshold > 0 && netAfterDiscount >= freeThreshold;
    const deliveryFee = qualifiesFreeDelivery
      ? 0
      : zone === 120
        ? store.settings.deliveryOutsideDhaka
        : store.settings.deliveryInsideDhaka;

    const isGift = Boolean(body.isGift);
    const giftWrapFee = isGift
      ? typeof store.settings.giftWrapFee === 'number'
        ? store.settings.giftWrapFee
        : 50
      : 0;
    const giftRecipient = isGift ? sanitizeText(body.giftRecipient, 80) || undefined : undefined;
    const giftMessage = isGift ? sanitizeText(body.giftMessage, 240) || undefined : undefined;
    const hidePriceOnInvoice = isGift && Boolean(body.hidePriceOnInvoice);

    const total = Math.max(0, netAfterDiscount + deliveryFee + giftWrapFee);
    const itemCount = verifiedItems.reduce((sum, item) => sum + item.qty, 0);

    const suffix = crypto.randomInt(1000, 9999);
    const order: OrderRecord = {
      orderId: `#SGBD-${suffix}-${Date.now().toString().slice(-3)}`,
      customerName,
      phone,
      address,
      zone,
      ...(district ? { district } : {}),
      paymentMethod,
      ...(paymentMethod === 'mfs' ? { mfsProvider, mfsSenderNumber, trxId } : {}),
      paymentStatus,
      subtotal,
      ...(discount > 0 ? { discount, couponCode: appliedCouponCode } : {}),
      deliveryFee,
      ...(isGift
        ? {
            isGift: true,
            giftWrapFee,
            ...(giftRecipient ? { giftRecipient } : {}),
            ...(giftMessage ? { giftMessage } : {}),
            hidePriceOnInvoice,
          }
        : {}),
      total,
      itemCount,
      items: verifiedItems,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    store.orders.unshift(order);
    saveStore(store);
    res.status(201).json(order);
  });

  // --- Admin Auth API ---
  app.get('/api/admin/status', (_req, res) => {
    const envConfig = getEnvAdminConfig();
    res.json({
      configured: Boolean(envConfig),
      claimed: Boolean(store.adminCredential),
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    if (getEnvAdminConfig() || store.adminCredential) {
      res.status(403).json({ error: 'Admin account is already configured' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const email = sanitizeText(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Valid email address is required' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    store.adminCredential = { email, salt, hash };
    saveStore(store);

    const token = signSessionToken(email);
    res.status(201).json({ token, email });
  });

  app.post('/api/admin/login', (req, res) => {
    const clientKey = getClientKey(req);
    if (!checkRateLimit(clientKey)) {
      res.status(429).json({ error: 'Too many failed attempts. Please try again later.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const email = sanitizeText(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const envConfig = getEnvAdminConfig();
    let authenticated = false;
    let activeEmail = email;

    if (envConfig) {
      const emailOk = safeEqualStrings(email, envConfig.email);
      const passOk = safeEqualStrings(password, envConfig.password);
      authenticated = emailOk && passOk;
      activeEmail = envConfig.email;
    } else if (store.adminCredential) {
      const emailOk = safeEqualStrings(email, store.adminCredential.email.toLowerCase());
      const passOk = verifyPasswordAgainstScrypt(password, store.adminCredential);
      authenticated = emailOk && passOk;
      activeEmail = store.adminCredential.email;
    } else {
      res.status(403).json({ error: 'Admin account has not been set up yet' });
      return;
    }

    if (!authenticated) {
      recordLoginFailure(clientKey);
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    clearLoginFailures(clientKey);
    const token = signSessionToken(activeEmail);
    res.json({ token, email: activeEmail });
  });

  app.post('/api/admin/logout', (req: AuthedRequest, res) => {
    const token = getBearerToken(req);
    if (token) {
      const payload = verifySessionToken(token);
      if (payload) {
        revokedJtis.add(payload.jti);
      }
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/me', requireAdmin, (req: AuthedRequest, res) => {
    res.json({
      email: req.adminEmail,
      envManaged: Boolean(getEnvAdminConfig()),
    });
  });

  app.post('/api/admin/change-password', requireAdmin, (req: AuthedRequest, res) => {
    if (getEnvAdminConfig()) {
      res.status(400).json({
        error: 'Admin password is managed by environment secrets. Update ADMIN_PASSWORD in Settings.',
      });
      return;
    }
    if (!store.adminCredential) {
      res.status(400).json({ error: 'No stored admin credential found' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!verifyPasswordAgainstScrypt(currentPassword, store.adminCredential)) {
      res.status(401).json({ error: 'Current password is incorrect' });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be at least 6 characters' });
      return;
    }

    const { salt, hash } = hashPassword(newPassword);
    store.adminCredential = {
      email: store.adminCredential.email,
      salt,
      hash,
    };
    saveStore(store);
    res.json({ ok: true });
  });

  // --- Protected Admin Overview ---
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const activeOrders = store.orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
    const pendingOrders = store.orders.filter((o) => o.status === 'pending').length;
    const deliveredOrders = store.orders.filter((o) => o.status === 'delivered').length;
    const outOfStockList = store.products.filter((p) => !p.inStock);

    const statusCounts: Record<OrderStatus, number> = {
      pending: 0,
      confirmed: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const o of store.orders) {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    }

    const categoryCounts: Record<string, number> = {};
    const categoryStats: Record<string, TopCategoryMetric> = {};
    for (const p of store.products) {
      categoryCounts[p.subCat] = (categoryCounts[p.subCat] || 0) + 1;
      if (!categoryStats[p.subCat]) {
        categoryStats[p.subCat] = {
          subCat: p.subCat,
          nameBn: p.categoryLabelBn,
          nameEn: p.categoryLabelEn,
          productCount: 0,
          orderQty: 0,
          revenue: 0,
        };
      }
      categoryStats[p.subCat].productCount += 1;
    }

    for (const o of activeOrders) {
      for (const item of o.items || []) {
        const prod = store.products.find((p) => p.id === item.id);
        const sub = prod?.subCat || 'smart_tech';
        if (categoryStats[sub]) {
          categoryStats[sub].orderQty += item.qty;
          categoryStats[sub].revenue += item.price * item.qty;
        }
      }
    }

    // Last 7 days daily revenue series
    const dayMap = new Map<string, DailyRevenuePoint>();
    const now = new Date();
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const isoKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dayMap.set(isoKey, { date: isoKey, label, revenue: 0, orders: 0 });
    }
    for (const o of activeOrders) {
      const isoKey = o.createdAt.slice(0, 10);
      const pt = dayMap.get(isoKey);
      if (pt) {
        pt.revenue += o.total;
        pt.orders += 1;
      }
    }

    const topCategories = Object.values(categoryStats)
      .sort((a, b) => (b.revenue !== a.revenue ? b.revenue - a.revenue : b.productCount - a.productCount))
      .slice(0, 8);

    const lowStockList = store.products.filter(
      (p) => p.inStock && typeof p.stockQty === 'number' && p.stockQty > 0 && p.stockQty <= 5
    );
    const pendingClaims = store.claims.filter((c) => c.status === 'pending').length;
    const pendingPayments = store.orders.filter(
      (o) => o.paymentStatus === 'pending_verification'
    ).length;
    const pendingTradeIns = store.tradeIns.filter((t) => t.status === 'pending').length;
    const pendingPreOrders = store.preOrders.filter((p) => p.status === 'pending').length;

    const overview: AdminOverview = {
      totalRevenue,
      totalOrders: store.orders.length,
      pendingOrders,
      deliveredOrders,
      totalProducts: store.products.length,
      outOfStockCount: outOfStockList.length,
      lowStockCount: lowStockList.length,
      pendingClaims,
      pendingPayments,
      pendingTradeIns,
      pendingPreOrders,
      restockAlertCount: store.restockAlerts.length,
      newsletterCount: store.newsletter.length,
      totalCoupons: store.coupons.length,
      totalReviews: store.reviews.length,
      categoryCounts,
      statusCounts,
      dailyRevenue: Array.from(dayMap.values()),
      topCategories,
      outOfStockProducts: outOfStockList.slice(0, 12).map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        stockQty: p.stockQty ?? 0,
        categoryLabelBn: p.categoryLabelBn,
        categoryLabelEn: p.categoryLabelEn,
      })),
      lowStockProducts: lowStockList.slice(0, 12).map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        stockQty: p.stockQty ?? 0,
        categoryLabelBn: p.categoryLabelBn,
        categoryLabelEn: p.categoryLabelEn,
      })),
    };
    res.json(overview);
  });

  // --- Protected Admin Coupons CRUD ---
  app.get('/api/admin/coupons', requireAdmin, (_req, res) => {
    res.json({ coupons: store.coupons });
  });

  app.post('/api/admin/coupons', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const code = normalizeCouponCode(body.code);
    const type: CouponType = body.type === 'flat' ? 'flat' : 'percent';
    const value = sanitizePositiveNumber(body.value, 1, type === 'percent' ? 90 : 50000);
    const minOrder = sanitizePositiveNumber(body.minOrder, 0, 500000) ?? 0;
    const maxDiscount =
      type === 'percent' && body.maxDiscount
        ? sanitizePositiveNumber(body.maxDiscount, 1, 50000) ?? undefined
        : undefined;

    if (!code || code.length < 3) {
      res.status(400).json({ error: 'Promo code must be at least 3 characters (letters/numbers)' });
      return;
    }
    if (value === null) {
      res.status(400).json({ error: 'Invalid discount value' });
      return;
    }
    if (store.coupons.some((c) => c.code.toUpperCase() === code)) {
      res.status(409).json({ error: 'A coupon with this code already exists' });
      return;
    }

    const coupon: Coupon = {
      code,
      type,
      value,
      minOrder,
      ...(maxDiscount ? { maxDiscount } : {}),
      active: body.active !== false,
      usageCount: 0,
      labelBn:
        sanitizeText(body.labelBn, 100) ||
        (type === 'percent' ? `${value}% ছাড়` : `৳${value} ছাড়`),
      labelEn:
        sanitizeText(body.labelEn, 100) ||
        (type === 'percent' ? `${value}% off` : `৳${value} off`),
      createdAt: new Date().toISOString(),
    };
    store.coupons.unshift(coupon);
    saveStore(store);
    res.status(201).json(coupon);
  });

  app.patch('/api/admin/coupons/:code', requireAdmin, (req, res) => {
    const code = normalizeCouponCode(decodeURIComponent(req.params.code));
    const coupon = store.coupons.find((c) => c.code.toUpperCase() === code);
    if (!coupon) {
      res.status(404).json({ error: 'Coupon not found' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    if (body.active !== undefined) {
      coupon.active = Boolean(body.active);
    }
    saveStore(store);
    res.json(coupon);
  });

  app.delete('/api/admin/coupons/:code', requireAdmin, (req, res) => {
    const code = normalizeCouponCode(decodeURIComponent(req.params.code));
    const idx = store.coupons.findIndex((c) => c.code.toUpperCase() === code);
    if (idx === -1) {
      res.status(404).json({ error: 'Coupon not found' });
      return;
    }
    store.coupons.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true });
  });

  // --- Protected Admin Reviews Moderation ---
  app.get('/api/admin/reviews', requireAdmin, (_req, res) => {
    const enriched = store.reviews.map((r) => {
      const prod = store.products.find((p) => p.id === r.productId);
      return { ...r, productName: prod?.name || `#${r.productId}` };
    });
    res.json({ reviews: enriched });
  });

  app.delete('/api/admin/reviews/:reviewId', requireAdmin, (req, res) => {
    const revId = decodeURIComponent(req.params.reviewId);
    const idx = store.reviews.findIndex((r) => r.id === revId);
    if (idx === -1) {
      res.status(404).json({ error: 'Review not found' });
      return;
    }
    store.reviews.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true });
  });

  // --- Protected Admin Claims, Restock Alerts & Newsletter ---
  app.get('/api/admin/claims', requireAdmin, (_req, res) => {
    res.json({ claims: store.claims });
  });

  app.patch('/api/admin/claims/:id', requireAdmin, (req, res) => {
    const claimId = decodeURIComponent(req.params.id);
    const claim = store.claims.find((c) => c.id === claimId);
    if (!claim) {
      res.status(404).json({ error: 'Claim not found' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    if (body.status !== undefined) {
      const nextStatus = sanitizeText(body.status, 20) as ClaimStatus;
      if (!VALID_CLAIM_STATUSES.includes(nextStatus)) {
        res.status(400).json({ error: 'Invalid claim status' });
        return;
      }
      claim.status = nextStatus;
    }
    if (body.adminNote !== undefined) {
      claim.adminNote = sanitizeText(body.adminNote, 400);
    }
    saveStore(store);
    res.json(claim);
  });

  app.delete('/api/admin/claims/:id', requireAdmin, (req, res) => {
    const claimId = decodeURIComponent(req.params.id);
    const idx = store.claims.findIndex((c) => c.id === claimId);
    if (idx === -1) {
      res.status(404).json({ error: 'Claim not found' });
      return;
    }
    store.claims.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true });
  });

  app.get('/api/admin/restock-alerts', requireAdmin, (_req, res) => {
    res.json({ alerts: store.restockAlerts });
  });

  app.delete('/api/admin/restock-alerts/:id', requireAdmin, (req, res) => {
    const alertId = decodeURIComponent(req.params.id);
    const idx = store.restockAlerts.findIndex((a) => a.id === alertId);
    if (idx === -1) {
      res.status(404).json({ error: 'Alert not found' });
      return;
    }
    store.restockAlerts.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true });
  });

  app.get('/api/admin/newsletter', requireAdmin, (_req, res) => {
    res.json({ subscribers: store.newsletter });
  });

  app.delete('/api/admin/newsletter/:id', requireAdmin, (req, res) => {
    const subId = decodeURIComponent(req.params.id);
    const idx = store.newsletter.findIndex((s) => s.id === subId);
    if (idx === -1) {
      res.status(404).json({ error: 'Subscriber not found' });
      return;
    }
    store.newsletter.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true });
  });

  // --- Protected Admin Trade-Ins & Pre-Orders ---
  app.get('/api/admin/trade-ins', requireAdmin, (_req, res) => {
    res.json({ tradeIns: store.tradeIns });
  });

  app.patch('/api/admin/trade-ins/:id', requireAdmin, (req, res) => {
    const id = decodeURIComponent(req.params.id);
    const record = store.tradeIns.find((t) => t.id === id);
    if (!record) {
      res.status(404).json({ error: 'Trade-in request not found' });
      return;
    }
    const status = sanitizeText((req.body as Record<string, unknown>).status, 24) as TradeInStatus;
    if (!VALID_TRADE_IN_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid trade-in status' });
      return;
    }
    record.status = status;
    saveStore(store);
    res.json(record);
  });

  app.delete('/api/admin/trade-ins/:id', requireAdmin, (req, res) => {
    const id = decodeURIComponent(req.params.id);
    const idx = store.tradeIns.findIndex((t) => t.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Trade-in request not found' });
      return;
    }
    store.tradeIns.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true });
  });

  app.get('/api/admin/preorders', requireAdmin, (_req, res) => {
    res.json({ preOrders: store.preOrders });
  });

  app.patch('/api/admin/preorders/:id', requireAdmin, (req, res) => {
    const id = decodeURIComponent(req.params.id);
    const record = store.preOrders.find((p) => p.id === id);
    if (!record) {
      res.status(404).json({ error: 'Pre-order not found' });
      return;
    }
    const status = sanitizeText((req.body as Record<string, unknown>).status, 24) as PreOrderStatus;
    if (!VALID_PREORDER_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid pre-order status' });
      return;
    }
    record.status = status;
    saveStore(store);
    res.json(record);
  });

  app.delete('/api/admin/preorders/:id', requireAdmin, (req, res) => {
    const id = decodeURIComponent(req.params.id);
    const idx = store.preOrders.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Pre-order not found' });
      return;
    }
    store.preOrders.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true });
  });

  // --- Protected Admin Orders ---
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    res.json({ orders: store.orders });
  });

  app.patch('/api/admin/orders/:orderId', requireAdmin, (req, res) => {
    const orderIdParam = decodeURIComponent(req.params.orderId);
    const body = req.body as Record<string, unknown>;
    const order = store.orders.find((o) => o.orderId === orderIdParam);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (body.status !== undefined) {
      const status = body.status as OrderStatus;
      if (!VALID_ORDER_STATUSES.includes(status)) {
        res.status(400).json({ error: 'Invalid order status' });
        return;
      }
      // Restore stock once when cancelling an order
      if (status === 'cancelled' && order.status !== 'cancelled' && !order.stockRestored) {
        for (const item of order.items || []) {
          const prod = store.products.find((p) => p.id === item.id);
          if (prod) {
            const current = typeof prod.stockQty === 'number' ? prod.stockQty : 0;
            prod.stockQty = current + item.qty;
            if (prod.stockQty > 0) prod.inStock = true;
          }
        }
        order.stockRestored = true;
      }
      order.status = status;
    }

    if (body.paymentStatus !== undefined) {
      const nextPay = sanitizeText(body.paymentStatus, 30) as PaymentVerificationStatus;
      if (!VALID_PAYMENT_STATUSES.includes(nextPay)) {
        res.status(400).json({ error: 'Invalid payment status' });
        return;
      }
      order.paymentStatus = nextPay;
    }

    saveStore(store);
    res.json(order);
  });

  app.delete('/api/admin/orders/:orderId', requireAdmin, (req, res) => {
    const orderIdParam = decodeURIComponent(req.params.orderId);
    const idx = store.orders.findIndex((o) => o.orderId === orderIdParam);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    store.orders.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true });
  });

  // --- Protected Admin Products ---
  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = sanitizeText(body.name, 120);
    const price = sanitizePositiveNumber(body.price, 1, 500000);
    const originalPriceRaw = body.originalPrice ? sanitizePositiveNumber(body.originalPrice, 1, 500000) : null;
    const subCatRaw = sanitizeText(body.subCat, 30) as SubCategory;
    const subCat: SubCategory = VALID_SUB_CATEGORIES.includes(subCatRaw) ? subCatRaw : 'earbuds';
    const meta = CATEGORY_LABELS[subCat];
    const catRaw = sanitizeText(body.cat, 30) as Exclude<FilterCategory, 'all'>;
    const cat = VALID_FILTER_CATEGORIES.includes(catRaw) ? catRaw : meta.cat;
    const img = sanitizeText(body.img, 1000);

    if (!name) {
      res.status(400).json({ error: 'Product name is required' });
      return;
    }
    if (price === null) {
      res.status(400).json({ error: 'Valid positive price is required' });
      return;
    }
    if (!isValidImageUrl(img)) {
      res.status(400).json({ error: 'Image URL must be a safe asset path or http(s) URL' });
      return;
    }

    const nextId = store.products.reduce((max, p) => Math.max(max, p.id), 0) + 1;
    const sku = sanitizeText(body.sku, 40) || `SGBD-X${nextId}`;
    const shortDescBn = sanitizeText(body.shortDescBn, 180) || name;
    const shortDescEn = sanitizeText(body.shortDescEn, 180) || name;
    const fullDescBn = sanitizeText(body.fullDescBn, 1200) || shortDescBn;
    const fullDescEn = sanitizeText(body.fullDescEn, 1200) || shortDescEn;
    const badgeBn = sanitizeText(body.badgeBn, 30) || undefined;
    const badgeEn = sanitizeText(body.badgeEn, 30) || badgeBn;

    const newProduct: Product = {
      id: nextId,
      sku,
      name,
      detailTitle: sanitizeText(body.detailTitle, 180) || name,
      cat,
      subCat,
      categoryLabelBn: meta.bn,
      categoryLabelEn: meta.en,
      price,
      ...(originalPriceRaw && originalPriceRaw > price ? { originalPrice: originalPriceRaw } : {}),
      ...(badgeBn ? { badgeBn, badgeEn, badgeTone: body.badgeTone === 'primary' ? 'primary' : 'secondary' } : {}),
      shortDescBn,
      shortDescEn,
      catalogDescBn: sanitizeText(body.catalogDescBn, 180) || shortDescBn,
      catalogDescEn: sanitizeText(body.catalogDescEn, 180) || shortDescEn,
      fullDescBn,
      fullDescEn,
      img,
      featuredOnHome: Boolean(body.featuredOnHome),
      inStock: body.inStock !== false,
      stockQty:
        body.stockQty !== undefined
          ? sanitizePositiveNumber(body.stockQty, 0, 10000) ?? 15
          : body.inStock === false
            ? 0
            : 15,
      colors: [
        { id: 'standard-black', labelBn: 'ম্যাট ব্ল্যাক', labelEn: 'Matte Black' },
        { id: 'classic-navy', labelBn: 'নেভি ব্লু', labelEn: 'Navy Blue' },
      ],
      specs: [
        { labelBn: 'ক্যাটাগরি', labelEn: 'Category', valueBn: meta.bn, valueEn: meta.en },
        { labelBn: 'ওয়ারেন্টি', labelEn: 'Warranty', valueBn: '৬–১২ মাস (অফিসিয়াল)', valueEn: '6–12 Months Official' },
      ],
    };

    store.products.unshift(newProduct);
    saveStore(store);
    res.status(201).json(newProduct);
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const existingIdx = store.products.findIndex((p) => p.id === id);
    if (existingIdx === -1) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const existing = store.products[existingIdx];
    const body = req.body as Record<string, unknown>;

    const name = body.name !== undefined ? sanitizeText(body.name, 120) : existing.name;
    const price =
      body.price !== undefined ? sanitizePositiveNumber(body.price, 1, 500000) : existing.price;
    const img = body.img !== undefined ? sanitizeText(body.img, 1000) : existing.img;

    if (!name) {
      res.status(400).json({ error: 'Product name is required' });
      return;
    }
    if (price === null) {
      res.status(400).json({ error: 'Valid positive price is required' });
      return;
    }
    if (!isValidImageUrl(img)) {
      res.status(400).json({ error: 'Invalid image URL' });
      return;
    }

    let subCat = existing.subCat;
    let cat = existing.cat;
    let categoryLabelBn = existing.categoryLabelBn;
    let categoryLabelEn = existing.categoryLabelEn;
    if (body.subCat !== undefined && VALID_SUB_CATEGORIES.includes(body.subCat as SubCategory)) {
      subCat = body.subCat as SubCategory;
      cat = CATEGORY_LABELS[subCat].cat;
      categoryLabelBn = CATEGORY_LABELS[subCat].bn;
      categoryLabelEn = CATEGORY_LABELS[subCat].en;
    }

    let originalPrice = existing.originalPrice;
    if (body.originalPrice !== undefined) {
      if (body.originalPrice === '' || body.originalPrice === null || Number(body.originalPrice) === 0) {
        originalPrice = undefined;
      } else {
        const parsedOrig = sanitizePositiveNumber(body.originalPrice, 1, 500000);
        originalPrice = parsedOrig && parsedOrig > price ? parsedOrig : undefined;
      }
    }

    const updated: Product = {
      ...existing,
      name,
      detailTitle: body.detailTitle !== undefined ? sanitizeText(body.detailTitle, 180) || name : existing.detailTitle,
      sku: body.sku !== undefined ? sanitizeText(body.sku, 40) || existing.sku : existing.sku,
      cat,
      subCat,
      categoryLabelBn,
      categoryLabelEn,
      price,
      originalPrice,
      shortDescBn: body.shortDescBn !== undefined ? sanitizeText(body.shortDescBn, 180) : existing.shortDescBn,
      shortDescEn: body.shortDescEn !== undefined ? sanitizeText(body.shortDescEn, 180) : existing.shortDescEn,
      catalogDescBn:
        body.catalogDescBn !== undefined
          ? sanitizeText(body.catalogDescBn, 180)
          : body.shortDescBn !== undefined
            ? sanitizeText(body.shortDescBn, 180)
            : existing.catalogDescBn,
      catalogDescEn:
        body.catalogDescEn !== undefined
          ? sanitizeText(body.catalogDescEn, 180)
          : body.shortDescEn !== undefined
            ? sanitizeText(body.shortDescEn, 180)
            : existing.catalogDescEn,
      fullDescBn: body.fullDescBn !== undefined ? sanitizeText(body.fullDescBn, 1200) : existing.fullDescBn,
      fullDescEn: body.fullDescEn !== undefined ? sanitizeText(body.fullDescEn, 1200) : existing.fullDescEn,
      badgeBn: body.badgeBn !== undefined ? sanitizeText(body.badgeBn, 30) || undefined : existing.badgeBn,
      badgeEn: body.badgeEn !== undefined ? sanitizeText(body.badgeEn, 30) || undefined : existing.badgeEn,
      img,
      inStock: body.inStock !== undefined ? Boolean(body.inStock) : existing.inStock,
      stockQty:
        body.stockQty !== undefined
          ? sanitizePositiveNumber(body.stockQty, 0, 10000) ?? existing.stockQty ?? 0
          : existing.stockQty ?? (existing.inStock ? 10 : 0),
      featuredOnHome:
        body.featuredOnHome !== undefined ? Boolean(body.featuredOnHome) : existing.featuredOnHome,
    };
    if (updated.stockQty === 0) {
      updated.inStock = false;
    }

    store.products[existingIdx] = updated;
    saveStore(store);
    res.json(updated);
  });

  // --- Protected Admin Bulk Product Update ---
  app.post('/api/admin/products/bulk', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const rawIds = Array.isArray(body.productIds) ? body.productIds : body.ids;
    if (!Array.isArray(rawIds) || rawIds.length === 0 || rawIds.length > 300) {
      res.status(400).json({ error: 'Select at least one product to update.' });
      return;
    }
    const idSet = new Set(rawIds.map((v) => Number(v)).filter((n) => Number.isInteger(n)));
    const action = sanitizeText(body.action, 30);
    let updatedCount = 0;

    for (const prod of store.products) {
      if (!idSet.has(prod.id)) continue;
      if (action === 'set_in_stock') {
        prod.inStock = true;
        if (!prod.stockQty || prod.stockQty <= 0) prod.stockQty = 10;
        updatedCount += 1;
      } else if (action === 'set_out_of_stock') {
        prod.inStock = false;
        prod.stockQty = 0;
        updatedCount += 1;
      } else if (action === 'set_stock') {
        const nextQty = sanitizePositiveNumber(body.value, 0, 10000);
        if (nextQty === null) {
          res.status(400).json({ error: 'Invalid stock quantity' });
          return;
        }
        prod.stockQty = nextQty;
        prod.inStock = nextQty > 0;
        updatedCount += 1;
      } else if (action === 'adjust_price_percent') {
        const pct = Number(body.value);
        if (!Number.isFinite(pct) || pct < -50 || pct > 100) {
          res.status(400).json({ error: 'Price adjustment must be between -50% and +100%.' });
          return;
        }
        const nextPrice = Math.max(50, Math.round(prod.price * (1 + pct / 100)));
        prod.price = nextPrice;
        updatedCount += 1;
      } else {
        res.status(400).json({ error: 'Invalid bulk action' });
        return;
      }
    }

    saveStore(store);
    res.json({ ok: true, updatedCount });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const idx = store.products.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    store.products.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true });
  });

  // --- Protected Admin Store Settings ---
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const hotline = sanitizeText(body.hotline, 40);
    const whatsapp = sanitizeText(body.whatsapp, 30).replace(/[^\d+]/g, '');
    const messenger = sanitizeText(body.messenger, 80).replace(/[^a-zA-Z0-9._-]/g, '');
    const deliveryInsideDhaka = sanitizePositiveNumber(body.deliveryInsideDhaka, 0, 5000);
    const deliveryOutsideDhaka = sanitizePositiveNumber(body.deliveryOutsideDhaka, 0, 5000);
    const announcementBn = sanitizeText(body.announcementBn, 180);
    const announcementEn = sanitizeText(body.announcementEn, 180);
    const addressBn = sanitizeText(body.addressBn, 240);
    const addressEn = sanitizeText(body.addressEn, 240);

    const freeDeliveryThreshold =
      body.freeDeliveryThreshold !== undefined
        ? sanitizePositiveNumber(body.freeDeliveryThreshold, 0, 100000) ?? 3000
        : store.settings.freeDeliveryThreshold ?? 3000;
    const giftWrapFee =
      body.giftWrapFee !== undefined
        ? sanitizePositiveNumber(body.giftWrapFee, 0, 2000) ?? 50
        : store.settings.giftWrapFee ?? 50;
    const rawCampaign = sanitizeText(body.activeCampaign, 20) as CampaignPreset;
    const activeCampaign: CampaignPreset = VALID_CAMPAIGN_PRESETS.includes(rawCampaign)
      ? rawCampaign
      : store.settings.activeCampaign || 'none';
    const campaignTitleBn = sanitizeText(body.campaignTitleBn, 120) || undefined;
    const campaignTitleEn = sanitizeText(body.campaignTitleEn, 120) || undefined;
    const campaignCouponCode = normalizeCouponCode(body.campaignCouponCode) || undefined;
    const campaignEndsAt = sanitizeText(body.campaignEndsAt, 40) || undefined;

    if (!hotline || deliveryInsideDhaka === null || deliveryOutsideDhaka === null) {
      res.status(400).json({ error: 'Invalid store settings values' });
      return;
    }

    store.settings = {
      hotline,
      whatsapp: whatsapp || DEFAULT_STORE_SETTINGS.whatsapp,
      messenger: messenger || DEFAULT_STORE_SETTINGS.messenger,
      deliveryInsideDhaka,
      deliveryOutsideDhaka,
      freeDeliveryThreshold,
      giftWrapFee,
      activeCampaign,
      ...(campaignTitleBn ? { campaignTitleBn } : {}),
      ...(campaignTitleEn ? { campaignTitleEn } : {}),
      ...(campaignCouponCode ? { campaignCouponCode } : {}),
      ...(campaignEndsAt ? { campaignEndsAt } : {}),
      announcementBn: announcementBn || DEFAULT_STORE_SETTINGS.announcementBn,
      announcementEn: announcementEn || DEFAULT_STORE_SETTINGS.announcementEn,
      addressBn: addressBn || DEFAULT_STORE_SETTINGS.addressBn,
      addressEn: addressEn || DEFAULT_STORE_SETTINGS.addressEn,
    };
    saveStore(store);
    res.json(store.settings);
  });

  // Unknown API routes return JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  // --- Vite Dev Middleware or Production Static ---
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  return app;
}

createApp()
  .then((app) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Smart Gadget BD server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
