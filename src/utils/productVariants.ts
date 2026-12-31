import type { Lang, Product, ProductVariantOption, StoreSettings } from '../types.ts';

export function getProductVariantGroupLabel(product: Product): { bn: string; en: string } | null {
  switch (product.subCat) {
    case 'mobile':
      return { bn: 'স্টোরেজ ও র‍্যাম নির্বাচন করুন:', en: 'Select Storage / Edition:' };
    case 'action_camera':
      return { bn: 'প্যাকেজ নির্বাচন করুন:', en: 'Select Bundle:' };
    case 'iphone_back':
      return { bn: 'প্যাকেজ / ফিনিশ:', en: 'Select Pack / Option:' };
    case 'phone_case':
      return { bn: 'কম্বো অপশন:', en: 'Select Combo:' };
    default:
      return null;
  }
}

export function getProductVariants(product: Product): ProductVariantOption[] {
  switch (product.subCat) {
    case 'mobile':
      if (product.price < 3500) {
        return [
          { id: 'std', labelBn: 'স্ট্যান্ডার্ড ফোন', labelEn: 'Standard Unit', priceDelta: 0 },
          { id: 'plus-card', labelBn: '৩২GB মেমোরি কার্ডসহ', labelEn: 'With 32GB Card', priceDelta: 450 },
        ];
      }
      return [
        { id: 'base', labelBn: '৬৪GB / ৪GB RAM', labelEn: '64GB / 4GB RAM', priceDelta: 0 },
        { id: 'mid', labelBn: '১২৮GB / ৬GB RAM', labelEn: '128GB / 6GB RAM', priceDelta: 1500 },
        { id: 'pro', labelBn: '২৫৬GB / ৮GB RAM', labelEn: '256GB / 8GB RAM', priceDelta: 3200 },
      ];
    case 'action_camera':
      return [
        { id: 'cam-only', labelBn: 'শুধু ক্যামেরা বক্স', labelEn: 'Camera Box Only', priceDelta: 0 },
        { id: 'card-mount', labelBn: '৩২GB কার্ড + হেলমেট মাউন্ট', labelEn: '32GB Card + Mount', priceDelta: 650 },
        { id: 'vlog-kit', labelBn: 'কমপ্লিট ভ্লগ কিট', labelEn: 'Complete Vlog Kit', priceDelta: 1450 },
      ];
    case 'iphone_back':
      return [
        { id: 'glass-only', labelBn: 'ব্যাক গ্লাস প্যানেল', labelEn: 'Back Glass Panel', priceDelta: 0 },
        { id: 'with-lens', labelBn: 'ক্যামেরা লেন্স রিংসহ', labelEn: 'With Lens Rings', priceDelta: 350 },
        { id: 'with-tools', labelBn: 'রিপেয়ার টুল কিটসহ', labelEn: 'With Repair Tools', priceDelta: 550 },
      ];
    case 'phone_case':
      return [
        { id: 'case-only', labelBn: 'শুধু ব্যাক কভার', labelEn: 'Cover Only', priceDelta: 0 },
        { id: 'case-glass', labelBn: 'গ্লাস প্রটেক্টরসহ', labelEn: 'With Tempered Glass', priceDelta: 220 },
      ];
    default:
      return [];
  }
}

export function computeVariantPrice(product: Product, variantLabelEn?: string): number {
  if (!variantLabelEn) return product.price;
  const variants = getProductVariants(product);
  const found = variants.find((v) => v.labelEn === variantLabelEn);
  return found ? product.price + found.priceDelta : product.price;
}

export function getCartItemKey(
  productId: number,
  colorEn?: string,
  variantLabelEn?: string
): string {
  return `${productId}::${(colorEn || 'std').trim().toLowerCase()}::${(variantLabelEn || 'base').trim().toLowerCase()}`;
}

export function buildWhatsAppOrderUrl(
  settings: StoreSettings,
  product: Product,
  qty: number,
  unitPrice: number,
  colorLabel: string,
  variantLabel: string | undefined,
  lang: Lang
): string {
  const digits = (settings.whatsapp || settings.hotline || '8801700000000').replace(/\D/g, '');
  const phone = digits.startsWith('880')
    ? digits
    : digits.startsWith('0')
      ? `88${digits}`
      : `880${digits}`;

  const lines =
    lang === 'bn'
      ? [
          'আসসালামু আলাইকুম, আমি Smart Gadget BD থেকে অর্ডার করতে চাই:',
          `পণ্য: ${product.name}`,
          `SKU: ${product.sku}`,
          `রঙ: ${colorLabel}`,
          ...(variantLabel ? [`অপশন: ${variantLabel}`] : []),
          `পরিমাণ: ${qty}`,
          `মোট মূল্য: ৳ ${unitPrice * qty} (+ ডেলিভারি)`,
        ]
      : [
          'Hello Smart Gadget BD, I would like to order:',
          `Product: ${product.name}`,
          `SKU: ${product.sku}`,
          `Color: ${colorLabel}`,
          ...(variantLabel ? [`Option: ${variantLabel}`] : []),
          `Qty: ${qty}`,
          `Subtotal: ৳ ${unitPrice * qty} (+ delivery)`,
        ];

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildMessengerOrderUrl(settings: StoreSettings): string {
  const handle = (settings.messenger || 'smartgadgetbd').replace(/[^a-zA-Z0-9._-]/g, '');
  return `https://m.me/${handle || 'smartgadgetbd'}`;
}
