export interface PreOrderLaunch {
  id: string;
  badgeBn: string;
  badgeEn: string;
  name: string;
  categoryBn: string;
  categoryEn: string;
  estimatedPrice: number;
  bookingAdvanceBn: string;
  bookingAdvanceEn: string;
  launchOffsetDays: number;
  etaBn: string;
  etaEn: string;
  img: string;
  colors: string[];
  highlightsBn: string[];
  highlightsEn: string[];
}

export const PRE_ORDER_LAUNCHES: PreOrderLaunch[] = [
  {
    id: 'launch-iphone16pm-back',
    badgeBn: 'লিমিটেড ব্যাচ',
    badgeEn: 'Limited Batch',
    name: 'iPhone 16 Pro Max Titanium Back Glass Kit',
    categoryBn: 'আইফোন স্পেয়ার পার্টস',
    categoryEn: 'iPhone Spare Parts',
    estimatedPrice: 4490,
    bookingAdvanceBn: 'কোনো অগ্রিম নেই — শুধু রিজার্ভ করুন',
    bookingAdvanceEn: 'Zero deposit — reserve now',
    launchOffsetDays: 6,
    etaBn: 'জানুয়ারি ২০২৭ এর প্রথম সপ্তাহ',
    etaEn: 'Early Jan 2027',
    img: '/src/assets/images/prod_iphone_back_glass_1798689059000.jpg',
    colors: ['Desert Titanium', 'Natural Titanium', 'Black Titanium'],
    highlightsBn: ['বিগ-হোল OEM কাটআউট', 'ম্যাগসেফ ম্যাগনেট রিং সহ', 'ফ্রি প্রিসিশন আঠা কিট'],
    highlightsEn: ['Big-hole OEM cutout', 'Built-in MagSafe magnet ring', 'Free precision adhesive kit'],
  },
  {
    id: 'launch-action-5pro',
    badgeBn: 'হট প্রি-অর্ডার',
    badgeEn: 'Hot Pre-Order',
    name: 'Pro Adventure 4K60 Action Camera Combo',
    categoryBn: 'অ্যাকশন ক্যামেরা',
    categoryEn: 'Action Camera',
    estimatedPrice: 12990,
    bookingAdvanceBn: '৳১,০০০ প্রি-অর্ডার ডিসকাউন্ট ভাউচার',
    bookingAdvanceEn: '৳1,000 early-bird discount',
    launchOffsetDays: 9,
    etaBn: 'আগামী ১০ দিনের মধ্যে স্টক ইন',
    etaEn: 'Arriving in 10 days',
    img: '/src/assets/images/prod_action_cam_kit_1798689055750.jpg',
    colors: ['Stealth Black', 'Arctic Silver'],
    highlightsBn: ['4K 60fps + Hyper EIS', '৩০ মিটার ওয়াটারপ্রুফ কেস', 'হেলমেট মাউন্ট + ২টি ব্যাটারি'],
    highlightsEn: ['4K 60fps + Hyper EIS', '30m waterproof housing', 'Helmet mount + 2 batteries'],
  },
  {
    id: 'launch-watch-s4',
    badgeBn: 'নতুন লঞ্চ',
    badgeEn: 'New Launch',
    name: 'AMOLED Ultra Calling Smartwatch 2027',
    categoryBn: 'স্মার্টওয়াচ',
    categoryEn: 'Smartwatch',
    estimatedPrice: 4890,
    bookingAdvanceBn: 'ফ্রি এক্সট্রা সিলিকন স্ট্র্যাপ',
    bookingAdvanceEn: 'Free extra silicone strap',
    launchOffsetDays: 4,
    etaBn: 'এই সপ্তাহেই শিপমেন্ট শুরু',
    etaEn: 'Shipping starts this week',
    img: '/src/assets/images/prod_watch_round_1798612983949.jpg',
    colors: ['Obsidian Black', 'Starlight Gold', 'Navy Blue'],
    highlightsBn: ['1.43" Always-On AMOLED', 'IP68 ওয়াটারপ্রুফ ও BT কলিং', '১০ দিন ব্যাটারি ব্যাকআপ'],
    highlightsEn: ['1.43" Always-On AMOLED', 'IP68 waterproof & BT calling', '10-day battery backup'],
  },
  {
    id: 'launch-earbuds-anc',
    badgeBn: 'আসন্ন ফ্ল্যাগশিপ',
    badgeEn: 'Upcoming Flagship',
    name: 'Studio Hybrid 48dB ANC Earbuds Pro',
    categoryBn: 'অডিও গ্যাজেট',
    categoryEn: 'Audio Gear',
    estimatedPrice: 3690,
    bookingAdvanceBn: 'আর্লি-বার্ড ১০% ছাড় নিশ্চিত',
    bookingAdvanceEn: 'Locked 10% early-bird off',
    launchOffsetDays: 12,
    etaBn: 'মধ্য জানুয়ারি ডেলিভারি',
    etaEn: 'Mid-January delivery',
    img: '/src/assets/images/prod_earbuds_1798612674004.jpg',
    colors: ['Pearl White', 'Matte Graphite'],
    highlightsBn: ['৪৮dB হাইব্রিড ANC', '৪০ ঘণ্টা টোটাল প্লেটাইম', 'লো-ল্যাটেন্সি গেমিং মোড'],
    highlightsEn: ['48dB hybrid ANC', '40h total playtime', 'Low-latency gaming mode'],
  },
];
