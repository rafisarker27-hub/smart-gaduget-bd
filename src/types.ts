export type Lang = 'bn' | 'en';

export type PageRoute =
  | 'home'
  | 'catalog'
  | 'product'
  | 'cart'
  | 'track'
  | 'claims'
  | 'tradein'
  | 'warranty'
  | 'admin';

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export type MfsProvider = 'bkash' | 'nagad';
export type PaymentVerificationStatus = 'cod' | 'pending_verification' | 'verified' | 'rejected';
export type ClaimType = 'return' | 'replacement' | 'warranty';
export type ClaimStatus = 'pending' | 'approved' | 'rejected' | 'resolved';
export type CampaignPreset = 'none' | 'eid' | 'boishakh' | 'mega11';
export type TradeInCondition = 'flawless' | 'good' | 'fair' | 'cracked';
export type TradeInStatus = 'pending' | 'quoted' | 'approved' | 'completed' | 'rejected';
export type PreOrderStatus = 'pending' | 'confirmed' | 'notified' | 'cancelled';

export interface StoreSettings {
  hotline: string;
  whatsapp?: string;
  messenger?: string;
  deliveryInsideDhaka: number;
  deliveryOutsideDhaka: number;
  freeDeliveryThreshold?: number;
  giftWrapFee?: number;
  activeCampaign?: CampaignPreset;
  campaignTitleBn?: string;
  campaignTitleEn?: string;
  campaignCouponCode?: string;
  campaignEndsAt?: string;
  announcementBn: string;
  announcementEn: string;
  addressBn: string;
  addressEn: string;
}

export interface DailyRevenuePoint {
  date: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface TopCategoryMetric {
  subCat: string;
  nameBn: string;
  nameEn: string;
  productCount: number;
  orderQty: number;
  revenue: number;
}

export interface AdminOverview {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalProducts: number;
  outOfStockCount: number;
  totalCoupons?: number;
  totalReviews?: number;
  lowStockCount?: number;
  pendingClaims?: number;
  pendingPayments?: number;
  pendingTradeIns?: number;
  pendingPreOrders?: number;
  restockAlertCount?: number;
  newsletterCount?: number;
  categoryCounts: Record<string, number>;
  statusCounts?: Record<OrderStatus, number>;
  dailyRevenue?: DailyRevenuePoint[];
  topCategories?: TopCategoryMetric[];
  outOfStockProducts?: Array<{
    id: number;
    name: string;
    sku: string;
    stockQty?: number;
    categoryLabelBn: string;
    categoryLabelEn: string;
  }>;
  lowStockProducts?: Array<{
    id: number;
    name: string;
    sku: string;
    stockQty: number;
    categoryLabelBn: string;
    categoryLabelEn: string;
  }>;
}

export interface ClaimRecord {
  id: string;
  orderId: string;
  customerName: string;
  phone: string;
  type: ClaimType;
  reason: string;
  status: ClaimStatus;
  adminNote?: string;
  createdAt: string;
}

export interface RestockAlert {
  id: string;
  productId: number;
  productName: string;
  contact: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface TradeInRecord {
  id: string;
  customerName: string;
  phone: string;
  deviceModelId: string;
  deviceName: string;
  storage: string;
  condition: TradeInCondition;
  batteryHealth: string;
  hasBox: boolean;
  estimatedMin: number;
  estimatedMax: number;
  targetProduct?: string;
  status: TradeInStatus;
  createdAt: string;
}

export interface PreOrderRecord {
  id: string;
  launchId: string;
  launchName: string;
  customerName: string;
  phone: string;
  email?: string;
  preferredColor?: string;
  qty: number;
  estimatedPrice: number;
  status: PreOrderStatus;
  createdAt: string;
}

export interface WarrantyCheckItem {
  productId: number;
  name: string;
  sku: string;
  serialCode: string;
  warrantyMonths: number;
  purchaseDate: string;
  expiryDate: string;
  remainingDays: number;
  active: boolean;
}

export interface WarrantyCheckResult {
  orderId: string;
  customerName: string;
  orderStatus: OrderStatus;
  purchaseDate: string;
  items: WarrantyCheckItem[];
}

export type CouponType = 'percent' | 'flat';

export interface Coupon {
  code: string;
  type: CouponType;
  value: number;
  minOrder: number;
  maxDiscount?: number;
  active: boolean;
  usageCount: number;
  labelBn?: string;
  labelEn?: string;
  createdAt?: string;
}

export interface ReviewRecord {
  id: string;
  productId: number;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductVariantOption {
  id: string;
  labelBn: string;
  labelEn: string;
  priceDelta: number;
}

export type FilterCategory =
  | 'all'
  | 'mobile'
  | 'camera'
  | 'iphone_parts'
  | 'watch'
  | 'audio'
  | 'power'
  | 'computing'
  | 'lifestyle';

export type SubCategory =
  | 'mobile'
  | 'action_camera'
  | 'earphone'
  | 'iphone_back'
  | 'phone_case'
  | 'smart_tech'
  | 'watch'
  | 'earbuds'
  | 'headphones'
  | 'powerbank'
  | 'speaker'
  | 'charger'
  | 'keyboard'
  | 'hub'
  | 'tripod'
  | 'lamp'
  | 'car'
  | 'cooling';

export type SortOption = 'featured' | 'low' | 'high';

export type PaymentMethod = 'cod' | 'mfs';

export interface ProductSpec {
  labelBn: string;
  labelEn: string;
  valueBn: string;
  valueEn: string;
}

export interface ProductColorOption {
  id: string;
  labelBn: string;
  labelEn: string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  detailTitle: string;
  cat: Exclude<FilterCategory, 'all'>;
  subCat: SubCategory;
  categoryLabelBn: string;
  categoryLabelEn: string;
  price: number;
  originalPrice?: number;
  badgeBn?: string;
  badgeEn?: string;
  badgeTone?: 'secondary' | 'primary';
  shortDescBn: string;
  shortDescEn: string;
  catalogDescBn: string;
  catalogDescEn: string;
  fullDescBn: string;
  fullDescEn: string;
  img: string;
  gallery?: string[];
  featuredOnHome?: boolean;
  inStock: boolean;
  stockQty?: number;
  colors: ProductColorOption[];
  specs: ProductSpec[];
}

export interface CartItem {
  id: number;
  cartKey?: string;
  name: string;
  price: number;
  qty: number;
  img: string;
  colorBn?: string;
  colorEn?: string;
  variantLabelBn?: string;
  variantLabelEn?: string;
}

export interface OrderRecord {
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  zone: 60 | 120;
  district?: string;
  paymentMethod: PaymentMethod;
  mfsProvider?: MfsProvider;
  mfsSenderNumber?: string;
  trxId?: string;
  paymentStatus?: PaymentVerificationStatus;
  subtotal: number;
  discount?: number;
  couponCode?: string;
  deliveryFee: number;
  isGift?: boolean;
  giftWrapFee?: number;
  giftRecipient?: string;
  giftMessage?: string;
  hidePriceOnInvoice?: boolean;
  total: number;
  itemCount: number;
  items?: CartItem[];
  status: OrderStatus;
  stockRestored?: boolean;
  createdAt: string;
}

export interface CategoryTile {
  id: SubCategory;
  filterCat: Exclude<FilterCategory, 'all'>;
  nameBn: string;
  nameEn: string;
  countBn: string;
  countEn: string;
  searchHint?: string;
}
