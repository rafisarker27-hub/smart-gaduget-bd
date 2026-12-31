import type { FilterCategory, Product, ProductColorOption, SubCategory } from '../types.ts';

export const NEW_IMG = {
  mobileBlack: '/src/assets/images/prod_mobile_black_1798689056215.jpg',
  mobileBlue: '/src/assets/images/prod_mobile_blue_1798689056375.jpg',
  featurePhone: '/src/assets/images/prod_feature_phone_1798689071772.jpg',
  actionCam: '/src/assets/images/prod_action_camera_1798689058523.jpg',
  actionCamKit: '/src/assets/images/prod_action_cam_kit_1798689055750.jpg',
  earphoneBlack: '/src/assets/images/prod_wired_earphone_1798689057289.jpg',
  earphoneWhite: '/src/assets/images/prod_earphone_typec_1798689072973.jpg',
  iphoneBackTit: '/src/assets/images/prod_iphone_back_glass_1798689059000.jpg',
  iphoneBackBlk: '/src/assets/images/prod_iphone_back_black_1798689072977.jpg',
  magsafeCase: '/src/assets/images/prod_magsafe_case_1798689073610.jpg',
  siliconeCase: '/src/assets/images/prod_silicone_case_1798689087209.jpg',
  wirelessMic: '/src/assets/images/prod_wireless_mic_1798689074134.jpg',
  braidedCable: '/src/assets/images/prod_braided_cable_1798689086189.jpg',
  watchSquare: '/src/assets/images/prod_smartwatch_1798612672209.jpg',
  watchRound: '/src/assets/images/prod_watch_round_1798612983949.jpg',
  earbudsBlack: '/src/assets/images/prod_earbuds_1798612674004.jpg',
  earbudsWhite: '/src/assets/images/prod_earbuds_white_1798612984599.jpg',
  headphonesBlack: '/src/assets/images/prod_headphones_1798612673240.jpg',
  headphonesSilver: '/src/assets/images/prod_headphones_silver_1798612984775.jpg',
  powerbankDark: '/src/assets/images/prod_powerbank_1798612674236.jpg',
  powerbankSlim: '/src/assets/images/prod_powerbank_slim_1798612984426.jpg',
  speakerBlack: '/src/assets/images/prod_speaker_1798612673309.jpg',
  speakerMini: '/src/assets/images/prod_speaker_mini_1798612985171.jpg',
  chargerWhite: '/src/assets/images/prod_charger_white_1798612985865.jpg',
  chargerDarkSvg: 'svg:gan-charger',
  keyboardMouse: '/src/assets/images/prod_keyboard_mouse_1798613202815.jpg',
  tripodRig: '/src/assets/images/prod_tripod_rig_1798613204232.jpg',
  deskLamp: '/src/assets/images/prod_desk_lamp_1798613203671.jpg',
  usbcHub: '/src/assets/images/prod_usbc_hub_1798613205191.jpg',
  carMount: '/src/assets/images/prod_car_mount_1798613204172.jpg',
  phoneCooler: '/src/assets/images/prod_phone_cooler_1798613205585.jpg',
} as const;

interface SeedSpec {
  skuPrefix: string;
  cat: Exclude<FilterCategory, 'all'>;
  subCat: SubCategory;
  labelBn: string;
  labelEn: string;
  name: string;
  price: number;
  originalPrice?: number;
  shortBn: string;
  shortEn: string;
  img: string;
  colors: ProductColorOption[];
  specA: [string, string, string, string];
  specB: [string, string, string, string];
  warrantyBn?: string;
  warrantyEn?: string;
  featuredOnHome?: boolean;
}

const C_STD: ProductColorOption[] = [
  { id: 'black', labelBn: 'জেট ব্ল্যাক', labelEn: 'Jet Black' },
  { id: 'navy', labelBn: 'নেভি ব্লু', labelEn: 'Navy Blue' },
];
const C_TIT: ProductColorOption[] = [
  { id: 'natural-titanium', labelBn: 'ন্যাচারাল টাইটানিয়াম', labelEn: 'Natural Titanium' },
  { id: 'graphite-black', labelBn: 'গ্রাফাইট ব্ল্যাক', labelEn: 'Graphite Black' },
  { id: 'sierra-blue', labelBn: 'সিয়েরা ব্লু', labelEn: 'Sierra Blue' },
];
const C_CASE: ProductColorOption[] = [
  { id: 'clear-navy', labelBn: 'ফ্রস্টেড নেভি', labelEn: 'Frosted Navy' },
  { id: 'burnt-orange', labelBn: 'বার্নট অরেঞ্জ', labelEn: 'Burnt Orange' },
  { id: 'matte-black', labelBn: 'ম্যাট ব্ল্যাক', labelEn: 'Matte Black' },
];
const C_AUDIO: ProductColorOption[] = [
  { id: 'black', labelBn: 'ম্যাট ব্ল্যাক', labelEn: 'Matte Black' },
  { id: 'white', labelBn: 'পার্ল হোয়াইট', labelEn: 'Pearl White' },
];

function makeProduct(id: number, s: SeedSpec): Product {
  const discountPct =
    s.originalPrice && s.originalPrice > s.price
      ? Math.round(((s.originalPrice - s.price) / s.originalPrice) * 100)
      : null;

  return {
    id,
    sku: `${s.skuPrefix}-${id}`,
    name: s.name,
    detailTitle: `${s.name} (${s.labelEn})`,
    cat: s.cat,
    subCat: s.subCat,
    categoryLabelBn: s.labelBn,
    categoryLabelEn: s.labelEn,
    price: s.price,
    ...(s.originalPrice ? { originalPrice: s.originalPrice } : {}),
    ...(discountPct && discountPct >= 5
      ? { badgeBn: `-${discountPct}%`, badgeEn: `-${discountPct}%`, badgeTone: 'secondary' as const }
      : {}),
    shortDescBn: s.shortBn,
    shortDescEn: s.shortEn,
    catalogDescBn: s.shortBn,
    catalogDescEn: s.shortEn,
    fullDescBn: `${s.name} — ${s.shortBn}। Smart Gadget BD থেকে পাচ্ছেন ১০০% অরিজিনাল পণ্য, দ্রুত হোম ডেলিভারি ও ${s.warrantyBn || '৬ মাসের অফিসিয়াল ওয়ারেন্টি'}।`,
    fullDescEn: `${s.name} — ${s.shortEn}. Ships nationwide from Smart Gadget BD with Cash on Delivery, bKash/Nagad checkout, and ${s.warrantyEn || '6 months official warranty'}.`,
    img: s.img,
    featuredOnHome: Boolean(s.featuredOnHome),
    inStock: id % 19 !== 0,
    colors: s.colors,
    specs: [
      { labelBn: s.specA[0], labelEn: s.specA[1], valueBn: s.specA[2], valueEn: s.specA[3] },
      { labelBn: s.specB[0], labelEn: s.specB[1], valueBn: s.specB[2], valueEn: s.specB[3] },
      { labelBn: 'ক্যাটাগরি', labelEn: 'Category', valueBn: s.labelBn, valueEn: s.labelEn },
      {
        labelBn: 'ওয়ারেন্টি',
        labelEn: 'Warranty',
        valueBn: s.warrantyBn || '৬ মাস (অফিসিয়াল)',
        valueEn: s.warrantyEn || '6 Months Official',
      },
    ],
  };
}

const RAW_NEW_PRODUCTS: SeedSpec[] = [
  // ==========================================================
  // 1. MOBILES & SMARTPHONES (26 products)
  // ==========================================================
  ...[
    ['Nokia 105 Classic Dual SIM', 1390, 1550, '১.৮″ ডিসপ্লে, ১০ দিন ব্যাটারি', '1.8″ Display, 10-Day Battery', NEW_IMG.featurePhone],
    ['Nokia 110 4G Feature Phone', 2190, 2450, '৪জি কলিং, এফএম ও টর্চ', '4G VoLTE, Wireless FM & Torch', NEW_IMG.featurePhone],
    ['Symphony D70 Dual SIM', 1450, 1650, '২.৪″ স্ক্রিন, ১৮০০mAh ব্যাটারি', '2.4″ Screen, 1800mAh Battery', NEW_IMG.featurePhone],
    ['Walton Olvio MM20 Button Phone', 1550, 1790, 'বড় স্পিকার, ডুয়াল সিম', 'Loud Speaker, Dual SIM', NEW_IMG.featurePhone],
    ['Itel Magic 4 Music Phone', 1850, 2100, 'বিগ ব্যাটারি, কিংস ভয়েস', 'Big Battery, King Voice', NEW_IMG.featurePhone],
    ['Tecno T528 Keypad 4G', 2490, 2850, '২.৮″ স্ক্রিন, ২৫০০mAh ব্যাটারি', '2.8″ Screen, 2500mAh Battery', NEW_IMG.featurePhone],
    ['Itel A50 (3/64GB)', 8490, 9200, '৬.৬″ ৯০Hz স্ক্রিন, ৫০০০mAh', '6.6″ 90Hz Screen, 5000mAh', NEW_IMG.mobileBlack],
    ['Itel A70 (4/128GB)', 9490, 10490, 'ডাইনামিক বার, টাইপ-সি চার্জ', 'Dynamic Bar, USB-C Charging', NEW_IMG.mobileBlue],
    ['Symphony Z70 (4/64GB)', 9290, 9990, '৫২MP ক্যামেরা, ৫০০০mAh', '52MP Camera, 5000mAh Battery', NEW_IMG.mobileBlack],
    ['Walton NexG N9 (4/128GB)', 10990, 11990, '৯০Hz ডিসপ্লে, ৫০MP AI ক্যামেরা', '90Hz Display, 50MP AI Camera', NEW_IMG.mobileBlue],
    ['Tecno Spark Go 1 (4/64GB)', 10490, 11500, '১২০Hz স্ক্রিন, ১৫W চার্জ', '120Hz Screen, 15W Fast Charge', NEW_IMG.mobileBlack],
    ['Infinix Smart 8 (4/128GB)', 11490, 12500, '৯০Hz পাঞ্চ-হোল, ৫০০০mAh', '90Hz Punch-Hole, 5000mAh', NEW_IMG.mobileBlue],
    ['Xiaomi Redmi A3 (4/64GB)', 10990, 11990, 'হ্যালো ডিজাইন, ৯০Hz স্ক্রিন', 'Halo Design, 90Hz Display', NEW_IMG.mobileBlack],
    ['Xiaomi Redmi 13C (6/128GB)', 14490, 15990, '৫০MP ক্যামেরা, ১৮W ফাস্ট চার্জ', '50MP Camera, 18W Fast Charge', NEW_IMG.mobileBlue],
    ['Realme C61 (6/128GB)', 14990, 16500, 'IP54 ডাস্টপ্রুফ, ৪৫W সাপোর্ট', 'IP54 Armor, Long Battery', NEW_IMG.mobileBlack],
    ['Realme Note 60 (4/128GB)', 12490, 13490, 'আর্মারশেল বডি, ৯০Hz স্ক্রিন', 'ArmorShell Body, 90Hz Display', NEW_IMG.mobileBlue],
    ['Samsung Galaxy A06 (4/64GB)', 13490, 14500, '৫০MP ক্যামেরা, ২৫W চার্জ', '50MP Camera, 25W Charge', NEW_IMG.mobileBlack],
    ['Samsung Galaxy A15 (6/128GB)', 19990, 21500, 'Super AMOLED, ৯০Hz স্ক্রিন', 'Super AMOLED, 90Hz Display', NEW_IMG.mobileBlue],
    ['Oppo A3x (4/64GB)', 13990, 14990, '৪৫W SuperVOOC, ১০০০ নিটস', '45W SuperVOOC, 1000-Nit', NEW_IMG.mobileBlue],
    ['Vivo Y18 (4/128GB)', 14990, 15990, 'IP54, ৫০০০mAh, ৯০Hz', 'IP54, 5000mAh, 90Hz Screen', NEW_IMG.mobileBlack],
    ['Motorola G24 Power (4/128GB)', 14490, 15900, '৬০০০mAh ব্যাটারি, ৩০W চার্জ', '6000mAh Battery, 30W Charge', NEW_IMG.mobileBlue],
    ['Tecno Spark 20 (8/128GB)', 15990, 17490, '৩২MP সেলফি, ডুয়াল স্পিকার', '32MP Selfie, Stereo Speakers', NEW_IMG.mobileBlack],
    ['Infinix Hot 40i (8/128GB)', 13990, 15490, '৫০MP + ৩২MP, ১৮W চার্জ', '50MP + 32MP, 18W Charge', NEW_IMG.mobileBlue],
    ['Xiaomi Redmi 13 (8/128GB)', 17990, 19490, '১০৮MP ক্যামেরা, ৩৩W চার্জ', '108MP Camera, 33W Fast Charge', NEW_IMG.mobileBlack],
    ['Realme C65 (8/128GB)', 18990, 20500, '৪৫W চার্জ, ৭.৬৪mm স্লিম', '45W Fast Charge, 7.64mm Slim', NEW_IMG.mobileBlue],
    ['Samsung Galaxy M15 5G (6/128GB)', 23990, 25990, '৬০০০mAh, Super AMOLED 5G', '6000mAh, Super AMOLED 5G', NEW_IMG.mobileBlack],
  ].map(([name, price, orig, bn, en, img], i): SeedSpec => ({
    skuPrefix: 'SGBD-M',
    cat: 'mobile',
    subCat: 'mobile',
    labelBn: 'মোবাইল ও ফোন',
    labelEn: 'Mobile Phone',
    name: name as string,
    price: price as number,
    originalPrice: orig as number,
    shortBn: bn as string,
    shortEn: en as string,
    img: img as string,
    colors: C_STD,
    specA: ['সিম সাপোর্ট', 'SIM', 'ডুয়াল ন্যানো সিম', 'Dual Nano SIM'],
    specB: ['ব্যাটারি', 'Battery', i < 6 ? '১৮০০–২৫০০mAh' : '৫০০০–৬০০০mAh', i < 6 ? '1800–2500mAh' : '5000–6000mAh'],
    warrantyBn: '১২ মাস (অফিসিয়াল)',
    warrantyEn: '12 Months Official',
    featuredOnHome: i === 13,
  })),

  // ==========================================================
  // 2. ACTION CAMERAS & MOUNTS (20 products)
  // ==========================================================
  ...[
    ['EKEN H9R 4K Ultra HD Action Cam', 3890, 4490, '4K ভিডিও, ৩০m ওয়াটারপ্রুফ', '4K Video, 30m Waterproof', NEW_IMG.actionCamKit],
    ['SJCAM SJ4000 Air 4K WiFi', 4490, 5200, '১৭০° ওয়াইড লেন্স, WiFi অ্যাপ', '170° Wide Lens, WiFi App', NEW_IMG.actionCam],
    ['SJCAM SJ4000 Dual Screen', 5990, 6800, 'ডুয়াল স্ক্রিন ভ্লগিং ক্যামেরা', 'Dual Screen Vlogging Cam', NEW_IMG.actionCamKit],
    ['SJCAM C100 Plus Thumb Cam', 5490, 6200, 'ম্যাগনেটিক থাম্ব সাইজ 4K', 'Magnetic Mini Thumb 4K Cam', NEW_IMG.actionCam],
    ['SJCAM SJ6 Legend Touch', 8990, 10200, 'টাচস্ক্রিন, জাইরো স্ট্যাবিলাইজেশন', 'Touchscreen, Gyro EIS', NEW_IMG.actionCamKit],
    ['SJCAM SJ8 Pro 4K 60fps', 14500, 16500, '60fps EIS, ডুয়াল মাইক', '4K 60fps EIS, Dual Mic', NEW_IMG.actionCam],
    ['Akaso EK7000 4K Sports Cam', 6490, 7490, 'রিমোট কন্ট্রোল, ৩০m কেস', 'Wrist Remote, 30m Case', NEW_IMG.actionCamKit],
    ['Akaso Brave 4 EIS Action Cam', 8490, 9600, 'ডিজিটাল জুম, অ্যান্টি-শেক', 'Digital Zoom, Anti-Shake', NEW_IMG.actionCam],
    ['Akaso Brave 7 LE Dual Display', 15990, 17900, 'IPX7 বডি, ৬-অ্যাক্সিস EIS', 'IPX7 Body, 6-Axis EIS', NEW_IMG.actionCamKit],
    ['H9 Sports Cam 1080p Budget', 1990, 2450, 'বাইক ও ট্রাভেল বাজেট ক্যাম', 'Budget Bike & Travel Cam', NEW_IMG.actionCamKit],
    ['M10 Helmet Vlog Action Cam', 2890, 3450, 'মোটরসাইকেল হেলমেট মাউন্টসহ', 'Includes Helmet Mount Kit', NEW_IMG.actionCam],
    ['S5 Dual Screen 4K EIS Cam', 4990, 5800, 'সেলফি স্ক্রিন ও মাইক সাপোর্ট', 'Front Screen, External Mic', NEW_IMG.actionCamKit],
    ['AT-M40 4K Bike Camera Kit', 3490, 3990, 'হ্যান্ডেলবার মাউন্ট ও ডাইভ কেস', 'Handlebar Mount & Dive Case', NEW_IMG.actionCamKit],
    ['Mini Cube 1080p Body Camera', 2250, 2690, 'পকেট সাইজ ও ক্লিপ মাউন্ট', 'Pocket Size, Clip Mount', NEW_IMG.actionCam],
    ['Dual Lens Car Dash Action Cam', 3690, 4290, 'নাইট ভিশন, লুপ রেকর্ডিং', 'Night Vision, Loop Recording', NEW_IMG.actionCam],
    ['360 Panoramic Action Cam Pocket', 12990, 14900, 'ওয়াইড 360° ভ্লগিং সাপোর্ট', 'Wide 360° Vlog Capture', NEW_IMG.actionCam],
    ['Full Face Helmet Chin Mount', 690, 890, 'অ্যাডজাস্টেবল স্ট্র্যাপ মাউন্ট', 'Adjustable Helmet Chin Mount', NEW_IMG.actionCamKit],
    ['Action Cam Chest Strap Harness', 790, 990, 'POV রাইডিং চেস্ট মাউন্ট', 'POV Riding Chest Mount', NEW_IMG.actionCamKit],
    ['Waterproof Floating Hand Grip', 590, 750, 'পানিতে ডুববে না, ফ্লোটিং গ্রিপ', 'Floating Handle for Water', NEW_IMG.actionCamKit],
    ['50-in-1 Action Cam Accessory Kit', 1890, 2350, 'ক্যারি কেস, স্ট্র্যাপ ও মাউন্ট', 'Carry Case, Straps & Mounts', NEW_IMG.actionCamKit],
  ].map(([name, price, orig, bn, en, img], i): SeedSpec => ({
    skuPrefix: 'SGBD-AC',
    cat: 'camera',
    subCat: 'action_camera',
    labelBn: 'অ্যাকশন ক্যামেরা',
    labelEn: 'Action Camera',
    name: name as string,
    price: price as number,
    originalPrice: orig as number,
    shortBn: bn as string,
    shortEn: en as string,
    img: img as string,
    colors: C_STD,
    specA: ['রেজোলিউশন', 'Resolution', i < 16 ? '1080p / 4K HD' : 'Universal Mount', i < 16 ? '1080p / 4K HD' : 'Universal Mount'],
    specB: ['ওয়াটারপ্রুফ', 'Waterproof', i < 16 ? '৩০ মিটার পর্যন্ত' : 'অ্যাডজাস্টেবল', i < 16 ? 'Up to 30m Case' : 'Adjustable Grip'],
    featuredOnHome: i === 2,
  })),

  // ==========================================================
  // 3. WIRED EARPHONES & IEMs (24 products)
  // ==========================================================
  ...[
    ['KZ EDX Pro Bass IEM Monitor', 1290, 1550, 'ডাইনামিক ড্রাইভার, ডিটাচেবল কেবল', 'Dynamic Driver, Detachable', NEW_IMG.earphoneBlack],
    ['KZ ZSN Pro X Dual Driver', 2190, 2590, 'মেটাল বডি, হাই-ফাই সাউন্ড', 'Metal Shell, Hi-Fi Tuning', NEW_IMG.earphoneBlack],
    ['QKZ AK6 Pro Hi-Fi Earphone', 590, 750, 'ডিপ বেস, ইন-লাইন মাইক', 'Deep Bass, Inline Mic', NEW_IMG.earphoneBlack],
    ['QKZ DM7 Metal Bass Earphone', 690, 850, 'মেটাল হাউজিং, ক্রিস্টাল ভয়েস', 'Metal Housing, Clear Mic', NEW_IMG.earphoneBlack],
    ['JBL C100SI Wired Earphone', 990, 1190, 'JBL সিগনেচার বেস, ৩.৫mm', 'JBL Pure Bass, 3.5mm Jack', NEW_IMG.earphoneBlack],
    ['JBL Tune 310C Type-C Earphone', 2390, 2790, 'USB-C, হাই-রেস অডিও, EQ', 'USB-C, Hi-Res Audio, EQ', NEW_IMG.earphoneWhite],
    ['Realme Buds 2 Wired (3.5mm)', 790, 950, '১১.২mm বেস বুস্ট, ম্যাগনেটিক', '11.2mm Bass Boost, Magnetic', NEW_IMG.earphoneBlack],
    ['Realme Buds 3 Wired Type-C', 1150, 1390, 'টাইপ-সি, ইন-ইয়ার কমফোর্ট', 'Type-C, Comfort Fit', NEW_IMG.earphoneWhite],
    ['Xiaomi Piston Basic Earphone', 550, 690, 'অ্যালুমিনিয়াম চেম্বার, লাইটওয়েট', 'Aluminum Chamber, Light Fit', NEW_IMG.earphoneBlack],
    ['Redmi Dual Driver In-Ear', 1090, 1290, 'ডুয়াল ড্রাইভার, ক্লিয়ার কল', 'Dual Driver, Crisp Calls', NEW_IMG.earphoneBlack],
    ['Samsung AKG Type-C Earphone', 1490, 1850, 'AKG টিউনড, ব্রেইডেড কেবল', 'AKG Tuned, Braided Cable', NEW_IMG.earphoneBlack],
    ['Samsung EHS64 Classic 3.5mm', 450, 590, 'পরিষ্কার ভয়েস ও হালকা ডিজাইন', 'Clear Voice & Light Design', NEW_IMG.earphoneWhite],
    ['Apple EarPods Type-C (OEM)', 2490, 2890, 'স্পিকার অডিও, USB-C প্লাগ', 'Balanced Audio, USB-C Plug', NEW_IMG.earphoneWhite],
    ['Apple EarPods Lightning (OEM)', 2390, 2790, 'আইফোন লাইটনিং কানেক্টর', 'Lightning Plug for iPhone', NEW_IMG.earphoneWhite],
    ['Oraimo Halos OEP-E21 Wired', 390, 490, 'বাজেট বেস, ১.২m কেবল', 'Budget Bass, 1.2m Cord', NEW_IMG.earphoneBlack],
    ['Baseus Encok H17 Lateral 3.5mm', 750, 920, '১৪mm ড্রাইভার, আরামদায়ক', '14mm Driver, Half In-Ear', NEW_IMG.earphoneWhite],
    ['Baseus Encok CZ20 Type-C', 1290, 1550, 'DAC চিপ, হাই-ফিডেলিটি', 'Built-in DAC, Hi-Fi Sound', NEW_IMG.earphoneWhite],
    ['Plextone G25 Gaming Earphone', 1390, 1690, 'গেমিং এল-শেপ প্লাগ, মাইক', 'Gaming L-Plug, Dual Mic', NEW_IMG.earphoneBlack],
    ['Moondrop Chu II IEM Wired', 2790, 3190, 'অ্যালয় নজল, অডিওফাইল টিউন', 'Alloy Nozzle, Audiophile', NEW_IMG.earphoneBlack],
    ['Tangzu Waner SG Hi-Fi IEM', 2650, 3090, 'ন্যাচারাল ভোকাল, ০.৭৮mm কেবল', 'Balanced Vocal, 0.78mm Pin', NEW_IMG.earphoneBlack],
    ['Ugreen HiTune Type-C Earphone', 1190, 1450, 'DAC ডিজিটাল, নয়েজ আইসোলেশন', 'DAC Chip, Clear Mic', NEW_IMG.earphoneWhite],
    ['OnePlus Type-C Bullets Style', 950, 1150, 'ফাস্ট রিপ্লেস, ডিপ বেস', 'Punchy Bass, USB-C', NEW_IMG.earphoneBlack],
    ['Hoco M101 Max Wired Stereo', 350, 450, 'দৈনন্দিন কল ও মিউজিকের জন্য', 'Daily Calls & Music', NEW_IMG.earphoneWhite],
    ['Jabra Style Inline Office Earphone', 1690, 1990, 'অফিস ও জুম কলিংয়ে সেরা', 'Clear Mic for Zoom/Calls', NEW_IMG.earphoneBlack],
  ].map(([name, price, orig, bn, en, img], i): SeedSpec => ({
    skuPrefix: 'SGBD-EP',
    cat: 'audio',
    subCat: 'earphone',
    labelBn: 'ওয়্যার্ড ইয়ারফোন',
    labelEn: 'Wired Earphone',
    name: name as string,
    price: price as number,
    originalPrice: orig as number,
    shortBn: bn as string,
    shortEn: en as string,
    img: img as string,
    colors: C_AUDIO,
    specA: ['কানেক্টর', 'Connector', (name as string).includes('Type-C') ? 'USB Type-C' : (name as string).includes('Lightning') ? 'Lightning' : '3.5mm Aux', (name as string).includes('Type-C') ? 'USB Type-C' : (name as string).includes('Lightning') ? 'Lightning' : '3.5mm Aux'],
    specB: ['মাইক্রোফোন', 'Microphone', 'ইন-লাইন HD মাইক', 'Inline HD Mic'],
    featuredOnHome: i === 0,
  })),

  // ==========================================================
  // 4. iPHONE BACK PARTS & BACK GLASS (28 products)
  // ==========================================================
  ...[
    ['iPhone X Back Glass Panel (Big Hole)', 690, 890, 'প্রিসিশন গ্লাস, সহজে লাগানো যায়', 'Big Hole Camera Cutout', NEW_IMG.iphoneBackBlk],
    ['iPhone XR Back Glass Panel', 750, 950, 'অরিজিনাল শাইন ও ক্যামেরা কাট', 'OEM Gloss Finish Glass', NEW_IMG.iphoneBackTit],
    ['iPhone XS Back Glass Panel', 790, 990, 'গ্লসি ব্যাক গ্লাস রিপ্লেসমেন্ট', 'OEM Rear Glass Panel', NEW_IMG.iphoneBackBlk],
    ['iPhone XS Max Back Glass Panel', 850, 1090, 'বড় ফ্রেম ফিটিং গ্লাস প্যানেল', 'Exact Fit Rear Glass', NEW_IMG.iphoneBackTit],
    ['iPhone 11 Back Glass (All Colors)', 890, 1150, 'বিগ হোল, কালার ম্যাচড', 'Big Hole, Color Matched', NEW_IMG.iphoneBackBlk],
    ['iPhone 11 Pro Matte Back Glass', 1050, 1290, 'ফ্রস্টেড ম্যাট গ্লাস ফিনিশ', 'Frosted Matte Finish', NEW_IMG.iphoneBackTit],
    ['iPhone 11 Pro Max Matte Back Glass', 1150, 1450, 'প্রিমিয়াম ম্যাট ব্যাক পার্ট', 'OEM Matte Back Panel', NEW_IMG.iphoneBackTit],
    ['iPhone 12 Back Glass Panel', 1190, 1490, 'MagSafe রিং কাটআউট সহ', 'MagSafe Ready Cutout', NEW_IMG.iphoneBackBlk],
    ['iPhone 12 Mini Back Glass Panel', 1150, 1420, 'কমপ্যাক্ট OEM গ্লাস প্যানেল', 'Precision Rear Glass', NEW_IMG.iphoneBackBlk],
    ['iPhone 12 Pro Matte Back Glass', 1390, 1690, 'ট্রিপল ক্যামেরা বিগ হোল', 'Triple Cam Big Hole', NEW_IMG.iphoneBackTit],
    ['iPhone 12 Pro Max Matte Back Glass', 1490, 1790, 'ফ্রস্টেড টাইটানিয়াম লুক', 'Frosted Premium Glass', NEW_IMG.iphoneBackTit],
    ['iPhone 13 Back Glass Panel', 1490, 1850, 'ডায়াগোনাল ক্যামেরা কাট', 'OEM Gloss Back Panel', NEW_IMG.iphoneBackBlk],
    ['iPhone 13 Mini Back Glass Panel', 1450, 1790, '১০০% ফিট রিপ্লেসমেন্ট গ্লাস', 'Exact Fit Replacement', NEW_IMG.iphoneBackBlk],
    ['iPhone 13 Pro Matte Back Glass', 1790, 2190, 'সিয়েরা ব্লু ও গ্রাফাইট কালার', 'Matte Sierra & Graphite', NEW_IMG.iphoneBackTit],
    ['iPhone 13 Pro Max Matte Back Glass', 1950, 2390, 'ম্যাগসেফ রেডি, অরিজিনাল ফিনিশ', 'MagSafe Ready Matte Glass', NEW_IMG.iphoneBackTit],
    ['iPhone 14 Back Glass + Frame Plate', 2190, 2650, 'ফ্লেক্স ও কয়েলসহ ব্যাক পার্ট', 'With MagSafe Coil & Plate', NEW_IMG.iphoneBackBlk],
    ['iPhone 14 Plus Back Glass Panel', 2290, 2790, 'বড় প্যানেল, সহজ ইনস্টল', 'Easy-Install Back Panel', NEW_IMG.iphoneBackBlk],
    ['iPhone 14 Pro Matte Back Glass', 2490, 2990, 'ম্যাট টেক্সচার, বিগ হোল', 'Matte Frosted Big Hole', NEW_IMG.iphoneBackTit],
    ['iPhone 14 Pro Max Back Glass', 2690, 3190, 'OEM কোয়ালিটি ব্যাক হাউজিং', 'OEM Rear Glass Housing', NEW_IMG.iphoneBackTit],
    ['iPhone 15 Back Glass (Color-Infused)', 2890, 3450, 'ম্যাট কালার ইনফিউজড গ্লাস', 'Matte Color-Infused Glass', NEW_IMG.iphoneBackBlk],
    ['iPhone 15 Plus Back Glass Assembly', 2990, 3590, 'ম্যাগনেট প্লেটসহ কমপ্লিট', 'With Magnet Plate Assembly', NEW_IMG.iphoneBackTit],
    ['iPhone 15 Pro Titanium Back Glass', 3490, 4150, 'ন্যাচারাল টাইটানিয়াম ফিনিশ', 'Natural Titanium Finish', NEW_IMG.iphoneBackTit],
    ['iPhone 15 Pro Max Back Glass Assembly', 3690, 4390, 'কয়েল ও ফ্রেম রেডি পার্ট', 'MagSafe Coil Included', NEW_IMG.iphoneBackTit],
    ['iPhone 16 Back Glass Panel', 3590, 4250, 'ভার্টিকাল ক্যামেরা কাটআউট', 'Vertical Cam Cutout Glass', NEW_IMG.iphoneBackBlk],
    ['iPhone 16 Pro Back Glass Assembly', 4190, 4890, 'নতুন টাইটানিয়াম ব্যাক পার্ট', 'Titanium Rear Assembly', NEW_IMG.iphoneBackTit],
    ['iPhone 16 Pro Max Back Glass', 4250, 4990, 'প্রিমিয়াম OEM ব্যাক গ্লাস', 'OEM Pro Max Back Part', NEW_IMG.iphoneBackTit],
    ['iPhone 11–15 Sapphire Camera Lens Ring', 550, 750, 'স্ক্র্যাচ-প্রুফ লেন্স গ্লাস সেট', 'Sapphire Lens Glass Set', NEW_IMG.iphoneBackTit],
    ['iPhone Back Glass Adhesive + Tool Kit', 490, 690, 'ওয়াটারপ্রুফ সিল ও স্ক্রুড্রাইভার', 'Adhesive Seal & Pry Tools', NEW_IMG.iphoneBackBlk],
  ].map(([name, price, orig, bn, en, img], i): SeedSpec => ({
    skuPrefix: 'SGBD-IB',
    cat: 'iphone_parts',
    subCat: 'iphone_back',
    labelBn: 'আইফোন ব্যাক পার্ট',
    labelEn: 'iPhone Back Part',
    name: name as string,
    price: price as number,
    originalPrice: orig as number,
    shortBn: bn as string,
    shortEn: en as string,
    img: img as string,
    colors: C_TIT,
    specA: ['ফিটিং', 'Fitment', 'OEM ১:১ প্রিসিশন', 'OEM 1:1 Precision'],
    specB: ['ফিনিশ', 'Finish', (name as string).includes('Matte') ? 'ফ্রস্টেড ম্যাট গ্লাস' : 'প্রিমিয়াম গ্লাস', (name as string).includes('Matte') ? 'Frosted Matte Glass' : 'Tempered OEM Glass'],
    warrantyBn: 'চেকিং রিপ্লেসমেন্ট',
    warrantyEn: 'Inspection Replacement',
    featuredOnHome: i === 21,
  })),

  // ==========================================================
  // 5. MAGSAFE CASES & BACK COVERS (20 products)
  // ==========================================================
  ...[
    ['iPhone 11 Clear Shockproof Cover', 320, 450, 'হলুদ না হওয়া ট্রান্সপারেন্ট', 'Anti-Yellow TPU Case', NEW_IMG.magsafeCase],
    ['iPhone 12 MagSafe Frosted Case', 590, 790, 'শক্ত ম্যাগনেট রিং, ম্যাট ব্যাক', 'Strong Magnet, Matte Back', NEW_IMG.magsafeCase],
    ['iPhone 12 Pro Max Silicone Cover', 490, 650, 'সফট মাইক্রোফাইবার লাইনিং', 'Soft Microfiber Lining', NEW_IMG.siliconeCase],
    ['iPhone 13 MagSafe Matte Navy Case', 650, 850, 'ক্যামেরা বাম্প প্রোটেকশন', 'Raised Camera Guard', NEW_IMG.magsafeCase],
    ['iPhone 13 Pro Liquid Silicone Case', 520, 690, 'অ্যান্টি-স্লিপ ও ডাস্ট ফ্রি', 'Soft-Touch Grip Finish', NEW_IMG.siliconeCase],
    ['iPhone 13 Pro Max Armor Ring Case', 690, 890, 'হ্যাভি ডিউটি ড্রপ প্রোটেকশন', 'Heavy-Duty Drop Guard', NEW_IMG.magsafeCase],
    ['iPhone 14 MagSafe Translucent Case', 690, 890, 'ম্যাগনেটিক চার্জার ফ্রেন্ডলি', 'MagSafe Charging Ready', NEW_IMG.magsafeCase],
    ['iPhone 14 Pro Silicone Back Cover', 550, 720, '৩টি প্রিমিয়াম কালার অপশন', '3 Matte Color Options', NEW_IMG.siliconeCase],
    ['iPhone 14 Pro Max Clear MagSafe', 790, 990, 'ক্রিস্টাল ক্লিয়ার পিসি ব্যাক', 'Crystal Clear PC Back', NEW_IMG.magsafeCase],
    ['iPhone 15 MagSafe Frosted Cover', 790, 990, 'ফিঙ্গারপ্রিন্ট ফ্রি ম্যাট বডি', 'Anti-Fingerprint Matte', NEW_IMG.magsafeCase],
    ['iPhone 15 Pro Titanium Edge Case', 890, 1150, 'অ্যালুমিনিয়াম ক্যামেরা ফ্রেম', 'Metal Camera Bezel', NEW_IMG.magsafeCase],
    ['iPhone 15 Pro Max Silicone Case', 650, 850, 'নরম টাচ ও ফুল সাইড কভার', 'Full Side Protection', NEW_IMG.siliconeCase],
    ['iPhone 16 MagSafe Clear Case', 890, 1150, 'ক্যামেরা কন্ট্রোল কাটআউট', 'Camera Control Cutout', NEW_IMG.magsafeCase],
    ['iPhone 16 Pro MagSafe Armor Case', 1190, 1490, 'মিলিটারি গ্রেড শকপ্রুফ', 'Military-Grade Protection', NEW_IMG.magsafeCase],
    ['iPhone 16 Pro Max Silicone Cover', 750, 950, 'স্লিম ও গ্রিপি ফিনিশ', 'Slim Grippy Finish', NEW_IMG.siliconeCase],
    ['Samsung S24 Ultra MagSafe Case', 890, 1150, 'ম্যাগনেটিক রিং ও S-Pen ফ্রি', 'MagSafe + S-Pen Ready', NEW_IMG.magsafeCase],
    ['Samsung A15 / A55 Matte Cover', 390, 520, 'স্লিম ফিট ম্যাট সিলিকন', 'Slim Fit Matte Silicone', NEW_IMG.siliconeCase],
    ['Redmi Note 13 Armor Back Case', 420, 550, 'এয়ারব্যাগ কর্নার প্রোটেকশন', 'Airbag Corner Shield', NEW_IMG.siliconeCase],
    ['Universal Waterproof Phone Pouch', 290, 390, 'বৃষ্টি ও সুইমিংয়ে নিরাপদ', 'IPX8 Rain & Pool Pouch', NEW_IMG.magsafeCase],
    ['Magnetic Metal Kickstand Case', 1490, 1850, 'ইনবিল্ট স্ট্যান্ড ও ম্যাগসেফ', 'Built-in Kickstand Ring', NEW_IMG.magsafeCase],
  ].map(([name, price, orig, bn, en, img]): SeedSpec => ({
    skuPrefix: 'SGBD-CS',
    cat: 'iphone_parts',
    subCat: 'phone_case',
    labelBn: 'ব্যাক কভার ও কেস',
    labelEn: 'Back Cover & Case',
    name: name as string,
    price: price as number,
    originalPrice: orig as number,
    shortBn: bn as string,
    shortEn: en as string,
    img: img as string,
    colors: C_CASE,
    specA: ['ম্যাটেরিয়াল', 'Material', 'TPU + PC / সিলিকন', 'TPU + PC / Silicone'],
    specB: ['ক্যামেরা সুরক্ষা', 'Protection', 'উঁচু বাম্প গার্ড', 'Raised Lens Bezel'],
    warrantyBn: '১ মাস রিপ্লেসমেন্ট',
    warrantyEn: '1 Month Replacement',
  })),

  // ==========================================================
  // 6. CABLES, WIRELESS MICS & TECH ACCESSORIES (24 products)
  // ==========================================================
  ...[
    ['K8 Wireless Collar Microphone', 690, 890, 'প্লাগ অ্যান্ড প্লে ভ্লগিং মাইক', 'Plug & Play Vlog Mic', NEW_IMG.wirelessMic],
    ['K9 Dual Wireless Lavalier Mic', 1190, 1490, 'একসাথে ২টি মাইক, নয়েজ রিডাকশন', 'Dual Mic, Noise Reduction', NEW_IMG.wirelessMic],
    ['Boya BY-M1 Pro Clip-On Mic', 1690, 1990, '৬ মিটার কেবল, ক্যামেরা ও ফোন', '6m Cord, Phone & DSLR', NEW_IMG.wirelessMic],
    ['J13 Wireless Mic Charging Case', 2490, 2950, 'চার্জিং কেসসহ ২৪ ঘণ্টা ব্যাকআপ', '24h Battery Charging Case', NEW_IMG.wirelessMic],
    ['SX31 Dual Lightning Wireless Mic', 1890, 2290, 'আইফোনের জন্য সরাসরি প্লাগইন', 'Direct Lightning for iPhone', NEW_IMG.wirelessMic],
    ['Anker 60W Braided USB-C Cable', 890, 1090, 'নাইলন ব্রেইডেড, ১.৮ মিটার', 'Nylon Braided, 1.8m Long', NEW_IMG.braidedCable],
    ['Baseus 100W PD Fast Cable', 790, 990, 'ই-মার্কার চিপ, ল্যাপটপ চার্জ', 'E-Marker Chip, Laptop PD', NEW_IMG.braidedCable],
    ['Ugreen 60W USB-C to C Cable', 650, 820, 'ফাস্ট ডাটা ও ফাস্ট চার্জিং', 'Fast Data & Charging', NEW_IMG.braidedCable],
    ['Oraimo 3A Fast Type-C Cable', 320, 420, 'দৈনন্দিন টেকসই ব্রেইডেড', 'Durable Everyday Cable', NEW_IMG.braidedCable],
    ['MFi Lightning Fast Cable (20W)', 790, 990, 'আইফোন ফাস্ট চার্জ সাপোর্ট', 'iPhone 20W PD Ready', NEW_IMG.braidedCable],
    ['3-in-1 Multi Fast Charging Cable', 490, 650, 'Type-C + Lightning + Micro', 'Type-C + Lightning + Micro', NEW_IMG.braidedCable],
    ['180° Rotating Gaming USB-C Cable', 550, 720, 'গেম খেলার সময় চার্জে আরাম', 'Swivel Gaming Connector', NEW_IMG.braidedCable],
    ['USB-C to 3.5mm Hi-Fi DAC Adapter', 590, 750, 'ক্লিয়ার সাউন্ড ডংগল অ্যাডাপ্টার', 'Clear Audio DAC Dongle', NEW_IMG.braidedCable],
    ['Dual OTG Type-C + USB-A Adapter', 290, 390, 'পেনড্রাইভ ও মাউস সংযোগ', 'Flash Drive & Mouse OTG', NEW_IMG.usbcHub],
    ['iPhone 11–16 Privacy Tempered Glass', 390, 520, 'পাশ থেকে স্ক্রিন দেখা যাবে না', 'Anti-Spy Privacy Glass', NEW_IMG.magsafeCase],
    ['Full Glue Curved 9D Screen Glass', 320, 450, 'ফুল কভার ও স্মুথ টাচ', 'Full Cover Smooth Touch', NEW_IMG.magsafeCase],
    ['Universal Tablet Aluminum Stand', 990, 1250, 'ফোল্ডেবল ও হাইট অ্যাডজাস্টেবল', 'Foldable Aluminum Stand', NEW_IMG.tripodRig],
    ['7-in-1 Gadget Cleaning Brush Kit', 390, 520, 'ইয়ারবাডস, স্ক্রিন ও কিবোর্ড', 'Earbuds, Screen & Keys', NEW_IMG.deskLamp],
    ['MagSafe Magnetic Wallet Card Slot', 790, 990, '৩টি কার্ড রাখার স্লিম ওয়ালেট', 'Slim 3-Card Snap Wallet', NEW_IMG.siliconeCase],
    ['Apple Watch Ocean Silicone Strap', 490, 650, 'সফট ও ওয়াটারপ্রুফ স্ট্র্যাপ', 'Soft Waterproof Strap', NEW_IMG.watchSquare],
    ['Universal Bluetooth Selfie Stick', 690, 890, 'রিমোট শাটার ও মিনি ট্রাইপড', 'Remote Shutter + Tripod', NEW_IMG.tripodRig],
    ['Dual Port Car Fast Charger (45W)', 790, 990, 'PD + QC3.0 কার চার্জার', 'PD + QC3.0 Car Charger', NEW_IMG.carMount],
    ['RGB Gaming Mouse Pad XL (80x30)', 1190, 1490, 'বড় সাইজ, নন-স্লিপ বেস', 'Extended RGB Desk Mat', NEW_IMG.keyboardMouse],
    ['Universal Laptop Cooling Pad', 1390, 1690, 'ডুয়াল সাইলেন্ট ফ্যান স্ট্যান্ড', 'Dual Silent Cooling Fans', NEW_IMG.phoneCooler],
  ].map(([name, price, orig, bn, en, img], i): SeedSpec => ({
    skuPrefix: 'SGBD-ST',
    cat: 'lifestyle',
    subCat: 'smart_tech',
    labelBn: 'কেবল, মাইক ও গ্যাজেট',
    labelEn: 'Cables, Mics & Tech',
    name: name as string,
    price: price as number,
    originalPrice: orig as number,
    shortBn: bn as string,
    shortEn: en as string,
    img: img as string,
    colors: C_STD,
    specA: ['ব্যবহার', 'Use Case', i < 5 ? 'ভ্লগিং ও ভিডিও রেকর্ডিং' : 'ফাস্ট চার্জ ও প্রোটেকশন', i < 5 ? 'Vlogging & Video Calls' : 'Fast Charge & Daily Tech'],
    specB: ['কম্প্যাটিবিলিটি', 'Compatibility', 'Android ও iPhone', 'Universal Android & iPhone'],
    featuredOnHome: i === 3,
  })),

  // ==========================================================
  // 7. EXTRA SMARTWATCHES (6), EARBUDS (6), HEADPHONES (5),
  //    POWER BANKS (5), SPEAKERS (5), CHARGERS (5),
  //    KEYBOARDS (4), HUBS (3), TRIPODS (3), LAMPS (3),
  //    CAR (3), COOLERS (3) -> +51 more distinct items!
  // ==========================================================
  ...[
    ['Amazfit Bip 5 Smart Watch', 5990, 6800, '১.৯১″ বড় স্ক্রিন, GPS ও কলিং', '1.91″ Screen, GPS & Calling', NEW_IMG.watchSquare, 'watch', 'watch', 'স্মার্টওয়াচ', 'Smartwatch'],
    ['Mibro Lite 2 AMOLED Watch', 4990, 5600, 'রাউন্ড AMOLED, মেটাল বডি', 'Round AMOLED, Metal Body', NEW_IMG.watchRound, 'watch', 'watch', 'স্মার্টওয়াচ', 'Smartwatch'],
    ['Kieslect Lora 2 Calling Watch', 4490, 5200, 'স্লিম ফ্রেম, অ্যামোলেড কলিং', 'Slim AMOLED Calling Watch', NEW_IMG.watchRound, 'watch', 'watch', 'স্মার্টওয়াচ', 'Smartwatch'],
    ['Haylou RS4 Max Smart Watch', 3290, 3800, '১.৯১″ ডিসপ্লে, ১০০+ স্পোর্টস', '1.91″ Screen, 100+ Modes', NEW_IMG.watchSquare, 'watch', 'watch', 'স্মার্টওয়াচ', 'Smartwatch'],
    ['Oraimo Watch 4 Plus Calling', 2890, 3390, '২.০১″ HD, ওয়্যারলেস চার্জিং', '2.01″ HD, Crisp Calling', NEW_IMG.watchSquare, 'watch', 'watch', 'স্মার্টওয়াচ', 'Smartwatch'],
    ['Noise ColorFit Pulse 3 Watch', 2490, 2950, '১.৯৬″ ডিসপ্লে, ফাস্ট চার্জ', '1.96″ Display, Fast Charge', NEW_IMG.watchRound, 'watch', 'watch', 'স্মার্টওয়াচ', 'Smartwatch'],

    ['Soundcore R50i NC Earbuds', 2990, 3550, '৪২dB ANC, ৪৫ ঘণ্টা প্লেটাইম', '42dB ANC, 45h Playtime', NEW_IMG.earbudsBlack, 'audio', 'earbuds', 'ইয়ারবাডস', 'Earbuds'],
    ['Oraimo SpaceBuds Neo ANC', 2490, 2990, 'থান্ডার বেস, ENC কলিং', 'Thunder Bass, ENC Calls', NEW_IMG.earbudsWhite, 'audio', 'earbuds', 'ইয়ারবাডস', 'Earbuds'],
    ['QCY T13 ANC 2 Earbuds', 2190, 2590, 'ক্লিয়ার ৪-মাইক ENC, ৩০h', '4-Mic ENC, 30h Battery', NEW_IMG.earbudsWhite, 'audio', 'earbuds', 'ইয়ারবাডস', 'Earbuds'],
    ['Realme Buds T310 ANC', 3490, 3990, '৪৬dB ANC, ১২.৪mm ড্রাইভার', '46dB ANC, 12.4mm Driver', NEW_IMG.earbudsBlack, 'audio', 'earbuds', 'ইয়ারবাডস', 'Earbuds'],
    ['Xiaomi Redmi Buds 6 Play', 1490, 1790, '৩৬ ঘণ্টা ব্যাটারি, ফাস্ট চার্জ', '36h Battery, Light Fit', NEW_IMG.earbudsWhite, 'audio', 'earbuds', 'ইয়ারবাডস', 'Earbuds'],
    ['Edifier W240TN ANC TWS', 4990, 5800, 'ডুয়াল ড্রাইভার, ক্রিস্টাল ভয়েস', 'Dual Driver, Hybrid ANC', NEW_IMG.earbudsBlack, 'audio', 'earbuds', 'ইয়ারবাডস', 'Earbuds'],

    ['Soundcore Q20i Hybrid ANC', 4490, 5200, '৪০ ঘণ্টা ANC, হাই-রেস বেস', '40h ANC, Hi-Res Sound', NEW_IMG.headphonesBlack, 'audio', 'headphones', 'হেডফোন', 'Headphones'],
    ['Edifier W820NB Plus ANC', 5290, 6100, 'LDAC হাই-রেস, ৪৯ ঘণ্টা', 'LDAC Hi-Res, 49h Play', NEW_IMG.headphonesSilver, 'audio', 'headphones', 'হেডফোন', 'Headphones'],
    ['Baseus Bowie D05 Wireless', 2790, 3290, '৭০ ঘণ্টা ব্যাটারি, ফোল্ডেবল', '70h Battery, Foldable', NEW_IMG.headphonesBlack, 'audio', 'headphones', 'হেডফোন', 'Headphones'],
    ['JBL Tune 520BT Wireless', 4990, 5600, '৫৭ ঘণ্টা Pure Bass সাউন্ড', '57h Pure Bass Wireless', NEW_IMG.headphonesSilver, 'audio', 'headphones', 'হেডফোন', 'Headphones'],
    ['Hoco W35 Max Wireless', 1890, 2290, '৯০ ঘণ্টা প্লেটাইম, মেটাল আর্ম', '90h Playtime, Metal Arm', NEW_IMG.headphonesSilver, 'audio', 'headphones', 'হেডফোন', 'Headphones'],

    ['Anker PowerCore 10000 Redux', 2690, 3190, '২৫W PD, কমপ্যাক্ট পকেট', '25W PD, Pocket Compact', NEW_IMG.powerbankSlim, 'power', 'powerbank', 'পাওয়ার ব্যাংক', 'Power Bank'],
    ['Baseus Blade 20000mAh 100W', 5990, 6900, 'ল্যাপটপ চার্জ সাপোর্ট, স্লিম', '100W Laptop Fast Charge', NEW_IMG.powerbankDark, 'power', 'powerbank', 'পাওয়ার ব্যাংক', 'Power Bank'],
    ['Ugreen MagFlow 10000mAh MagSafe', 3490, 4100, 'ওয়্যারলেস ম্যাগনেটিক চার্জ', 'Magnetic Wireless Snap', NEW_IMG.powerbankSlim, 'power', 'powerbank', 'পাওয়ার ব্যাংক', 'Power Bank'],
    ['Xiaomi 20000mAh 33W Pro', 3190, 3690, 'ডুয়াল USB-C ফাস্ট আউটপুট', '33W Dual Fast Output', NEW_IMG.powerbankDark, 'power', 'powerbank', 'পাওয়ার ব্যাংক', 'Power Bank'],
    ['Joyroom 30000mAh 65W Power Bank', 4490, 5200, 'ডিজিটাল ডিসপ্লে, ভ্রমণ সেরা', 'LED Display, 65W Output', NEW_IMG.powerbankDark, 'power', 'powerbank', 'পাওয়ার ব্যাংক', 'Power Bank'],

    ['JBL Go 4 Portable Speaker', 3990, 4590, 'IP67 ওয়াটারপ্রুফ, ৭ ঘণ্টা', 'IP67 Waterproof, 7h Play', NEW_IMG.speakerMini, 'audio', 'speaker', 'স্পিকার', 'Speaker'],
    ['Soundcore Select 4 Go', 2790, 3290, 'IP67 ফ্লোটিং, ২০ ঘণ্টা প্লে', 'IP67 Floating, 20h Play', NEW_IMG.speakerMini, 'audio', 'speaker', 'স্পিকার', 'Speaker'],
    ['Tronsmart Trip 10W Outdoor', 2190, 2590, 'IPX7, TWS পেয়ারিং, ২০h', 'IPX7, TWS Stereo Pair', NEW_IMG.speakerBlack, 'audio', 'speaker', 'স্পিকার', 'Speaker'],
    ['Microlab M-108BT 2.1 Speaker', 3690, 4290, 'সাবউফার বেস, ডেস্ক ও টিভি', 'Subwoofer Bass 2.1 Set', NEW_IMG.speakerBlack, 'audio', 'speaker', 'স্পিকার', 'Speaker'],
    ['Oraimo Wrap Mini Boombox', 1990, 2390, 'RGB লাইট, শক্তিশালী বেস', 'RGB Glow, Deep Bass', NEW_IMG.speakerMini, 'audio', 'speaker', 'স্পিকার', 'Speaker'],

    ['Anker Nano II 65W GaN Charger', 3490, 3990, '৩-পোর্ট ল্যাপটপ ও ফোন', '3-Port Laptop & Phone', NEW_IMG.chargerDarkSvg, 'power', 'charger', 'ফাস্ট চার্জার', 'Fast Charger'],
    ['Ugreen Nexode 45W Dual USB-C', 2190, 2590, 'স্যামসাং ও আইফোন ফাস্ট', 'Dual-C PD Fast Wall', NEW_IMG.chargerWhite, 'power', 'charger', 'ফাস্ট চার্জার', 'Fast Charger'],
    ['Baseus GaN5 Pro 65W Adapter', 2690, 3190, 'কমপ্যাক্ট, তাপ নিয়ন্ত্রিত', 'Compact Cool GaN5 Tech', NEW_IMG.chargerDarkSvg, 'power', 'charger', 'ফাস্ট চার্জার', 'Fast Charger'],
    ['Apple 20W USB-C Power Adapter', 2290, 2690, 'আইফোন ১১–১৬ ফাস্ট চার্জ', 'Original Speed iPhone PD', NEW_IMG.chargerWhite, 'power', 'charger', 'ফাস্ট চার্জার', 'Fast Charger'],
    ['Samsung 45W Super Fast Adapter', 2490, 2890, 'S23/S24 সুপার ফাস্ট চার্জ', 'Super Fast Charging 2.0', NEW_IMG.chargerWhite, 'power', 'charger', 'ফাস্ট চার্জার', 'Fast Charger'],

    ['AULA F75 Mechanical Keyboard', 4990, 5600, 'হট-সোয়াপ, ট্রাই-মোড ওয়্যারলেস', 'Hot-Swap Tri-Mode Mech', NEW_IMG.keyboardMouse, 'computing', 'keyboard', 'কিবোর্ড ও মাউস', 'Keyboard & Mouse'],
    ['Logitech Pebble K380s + M350s', 3890, 4490, 'মাল্টি-ডিভাইস সাইলেন্ট সেট', 'Silent Multi-Device Combo', NEW_IMG.keyboardMouse, 'computing', 'keyboard', 'কিবোর্ড ও মাউস', 'Keyboard & Mouse'],
    ['Redragon K617 Fizz 60% RGB', 2990, 3490, 'কমপ্যাক্ট গেমিং মেকানিকাল', '60% RGB Gaming Mech', NEW_IMG.keyboardMouse, 'computing', 'keyboard', 'কিবোর্ড ও মাউস', 'Keyboard & Mouse'],
    ['Attack Shark X3 Wireless Mouse', 3290, 3790, '৪৯g আল্ট্রা-লাইট গেমিং', '49g Tri-Mode Gaming', NEW_IMG.keyboardMouse, 'computing', 'keyboard', 'কিবোর্ড ও মাউস', 'Keyboard & Mouse'],

    ['Ugreen 7-in-1 4K60 USB-C Hub', 2990, 3490, 'HDMI 4K, SD, 100W PD', '4K HDMI, SD, 100W PD', NEW_IMG.usbcHub, 'computing', 'hub', 'ইউএসবি হাব', 'USB-C Hub'],
    ['Baseus Metal Gleam 8-in-1 Hub', 3190, 3690, 'গিগাবিট LAN ও ৪K HDMI', 'Gigabit LAN + 4K HDMI', NEW_IMG.usbcHub, 'computing', 'hub', 'ইউএসবি হাব', 'USB-C Hub'],
    ['Orico 4-Port USB 3.0 Mini Hub', 790, 990, '৫Gbps ফাস্ট ডাটা ট্রান্সফার', '5Gbps SuperSpeed Hub', NEW_IMG.usbcHub, 'computing', 'hub', 'ইউএসবি হাব', 'USB-C Hub'],

    ['Ulanzi MT-44 Extendable Tripod', 1790, 2190, 'ভ্লগ ও মোবাইল স্ট্যান্ড', 'Extendable Vlog Tripod', NEW_IMG.tripodRig, 'lifestyle', 'tripod', 'ট্রাইপড স্ট্যান্ড', 'Tripod Stand'],
    ['Weifeng WT-3110 Pro Tripod', 990, 1290, '১০০cm হাইট, ফোন ও ক্যামেরা', '100cm Phone/DSLR Tripod', NEW_IMG.tripodRig, 'lifestyle', 'tripod', 'ট্রাইপড স্ট্যান্ড', 'Tripod Stand'],
    ['10" RGB Ring Light + Tripod Set', 1290, 1590, 'লাইভ, টিকটক ও জুম লাইটিং', 'Live Stream Ring Kit', NEW_IMG.tripodRig, 'lifestyle', 'tripod', 'ট্রাইপড স্ট্যান্ড', 'Tripod Stand'],

    ['Baseus i-wok Screen Light Bar', 2290, 2690, 'মনিটর হ্যাংগিং আই-কেয়ার লাইট', 'Monitor Eye-Care Light', NEW_IMG.deskLamp, 'lifestyle', 'lamp', 'স্মার্ট ল্যাম্প', 'Smart Lamp'],
    ['Mi Smart LED Desk Lamp 1S', 3490, 3990, 'অ্যাপ কন্ট্রোল ও ফ্লিকার-ফ্রি', 'App Control Flicker-Free', NEW_IMG.deskLamp, 'lifestyle', 'lamp', 'স্মার্ট ল্যাম্প', 'Smart Lamp'],
    ['Rechargeable Touch Study Lamp', 890, 1150, 'লোডশেডিংয়ে ৫ ঘণ্টা আলো', '5h Backup Touch Lamp', NEW_IMG.deskLamp, 'lifestyle', 'lamp', 'স্মার্ট ল্যাম্প', 'Smart Lamp'],

    ['Baseus MagSafe Car Vent Mount', 1290, 1590, 'শক্ত ম্যাগনেটিক ফোন হোল্ডার', 'Strong Magnetic Grip', NEW_IMG.carMount, 'lifestyle', 'car', 'কার গ্যাজেট', 'Car Mount'],
    ['Dashboard Vacuum Car Phone Holder', 890, 1150, '৩৬০° রোটেটিং ও ওয়ান-টাচ লক', '360° One-Touch Lock', NEW_IMG.carMount, 'lifestyle', 'car', 'কার গ্যাজেট', 'Car Mount'],
    ['Car Bluetooth FM Transmitter', 990, 1290, 'গান ও হ্যান্ডস-ফ্রি কলিং', 'BT Audio & Car Calling', NEW_IMG.carMount, 'lifestyle', 'car', 'কার গ্যাজেট', 'Car Mount'],

    ['Black Shark FunCooler 4 Pro', 3490, 3990, 'আল্ট্রা-কুল PUBG/গেমিং ফ্যান', 'Ultra Ice-Cool Gaming', NEW_IMG.phoneCooler, 'lifestyle', 'cooling', 'কুলিং ফ্যান ও গেমিং', 'Cooling & Gaming'],
    ['Memo CX07 Magnetic Phone Cooler', 1390, 1690, 'ম্যাগনেটিক স্ন্যাপ ও RGB', 'Magnetic Snap RGB Cooler', NEW_IMG.phoneCooler, 'lifestyle', 'cooling', 'কুলিং ফ্যান ও গেমিং', 'Cooling & Gaming'],
    ['Mini Handheld Turbo Pocket Fan', 790, 990, 'রিচার্জেবল ও ১০০-স্পিড হাওয়া', 'Rechargeable Pocket Fan', NEW_IMG.phoneCooler, 'lifestyle', 'cooling', 'কুলিং ফ্যান ও গেমিং', 'Cooling & Gaming'],
  ].map(([name, price, orig, bn, en, img, cat, subCat, labelBn, labelEn]): SeedSpec => ({
    skuPrefix: 'SGBD-EX',
    cat: cat as Exclude<FilterCategory, 'all'>,
    subCat: subCat as SubCategory,
    labelBn: labelBn as string,
    labelEn: labelEn as string,
    name: name as string,
    price: price as number,
    originalPrice: orig as number,
    shortBn: bn as string,
    shortEn: en as string,
    img: img as string,
    colors: C_STD,
    specA: ['কোয়ালিটি', 'Quality', '১০০% অরিজিনাল', '100% Authentic'],
    specB: ['ডেলিভারি', 'Delivery', 'সারাদেশে ক্যাশ অন', 'Nationwide COD'],
  })),
];

export const EXPANDED_PRODUCTS: Product[] = RAW_NEW_PRODUCTS.map((spec, idx) =>
  makeProduct(100 + idx, spec)
);
