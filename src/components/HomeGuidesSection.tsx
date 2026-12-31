import { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, X } from 'lucide-react';
import { FilterCategory, Lang, SubCategory } from '../types';
import { RevealOnScroll } from './RevealOnScroll';
import { ZoomableImage } from './ZoomableImage';

interface GuideItem {
  id: string;
  tagBn: string;
  tagEn: string;
  titleBn: string;
  titleEn: string;
  excerptBn: string;
  excerptEn: string;
  readTimeBn: string;
  readTimeEn: string;
  img: string;
  pointsBn: string[];
  pointsEn: string[];
  ctaBn: string;
  ctaEn: string;
  targetCat: FilterCategory;
  targetSubCat: SubCategory | null;
}

const BUYING_GUIDES: GuideItem[] = [
  {
    id: 'action-camera-guide',
    tagBn: 'অ্যাকশন ক্যাম গাইড',
    tagEn: 'Camera Guide',
    titleBn: 'বাইক রাইডিং ও ভ্লগিংয়ের জন্য সেরা ৪কে অ্যাকশন ক্যামেরা যেভাবে বাছাই করবেন',
    titleEn: 'How to Choose the Best 4K Action Camera for Rides & Vlogs',
    excerptBn:
      'রেজোলিউশন, EIS স্ট্যাবিলাইজেশন, ওয়াটারপ্রুফ কেস ও হেলমেট মাউন্ট—কেনার আগে জরুরি ৫টি বিষয় জানুন।',
    excerptEn:
      'Check stabilization, waterproof housing, battery backup, and helmet mount kits before ordering.',
    readTimeBn: '৩ মিনিট পড়ুন',
    readTimeEn: '3 min read',
    img: '/src/assets/images/prod_action_cam_kit_1798689055750.jpg',
    pointsBn: [
      'রাইডিং ভিডিওর জন্য অবশ্যই EIS (Electronic Image Stabilization) সাপোর্ট দেখে নিন।',
      'হেলমেট মাউন্ট, এক্সট্রা ব্যাটারি ও ওয়াটারপ্রুফ হাউজিং কমপ্লিট কিটে নিলে খরচ বাঁচে।',
      'বাইরের ভ্লগিংয়ে এক্সটার্নাল মাইক সাপোর্ট ও ওয়াইড-অ্যাঙ্গেল লেন্স ভয়েস ও ফ্রেম পরিষ্কার রাখে।',
      '4K 30fps বা 60fps রেকর্ডিংয়ের জন্য U3 / V30 হাই-স্পিড মেমোরি কার্ড ব্যবহার করুন।',
    ],
    pointsEn: [
      'Prioritize Electronic Image Stabilization (EIS) for smooth motorcycle and travel footage.',
      'Choose a complete mount kit with extra battery and waterproof housing to save more.',
      'External mic support dramatically improves wind-cut voice clarity for outdoor vlogs.',
      'Pair 4K 30fps/60fps cameras with a U3/V30 high-speed microSD card to avoid dropped frames.',
    ],
    ctaBn: 'অ্যাকশন ক্যামেরা দেখুন',
    ctaEn: 'Browse Action Cameras',
    targetCat: 'camera',
    targetSubCat: 'action_camera',
  },
  {
    id: 'iphone-back-glass-guide',
    tagBn: 'রিপেয়ার চেকলিস্ট',
    tagEn: 'Parts Checklist',
    titleBn: 'আইফোন ব্যাক গ্লাস পরিবর্তনের আগে যা অবশ্যই মিলিয়ে নেবেন',
    titleEn: 'iPhone Back Glass Replacement Checklist Before You Buy',
    excerptBn:
      'সঠিক মডেল, বড় ক্যামেরা হোল কাটআউট, ম্যাগসেফ রিং ও OEM ফিনিশ—ভুল অর্ডার এড়াতে দ্রুত চেকলিস্ট।',
    excerptEn:
      'Match your exact iPhone model, camera bezel cutout, MagSafe ring alignment, and glass finish.',
    readTimeBn: '২ মিনিট পড়ুন',
    readTimeEn: '2 min read',
    img: '/src/assets/images/prod_iphone_back_glass_1798689059000.jpg',
    pointsBn: [
      'Settings → General → About থেকে iPhone-এর সঠিক মডেল (যেমন 13 Pro vs 13 Pro Max) যাচাই করুন।',
      'বিগ-হোল (Big Hole) ব্যাক গ্লাস নিলে ক্যামেরা লেন্স রিং খুলে বসানো অনেক সহজ হয়।',
      'ওয়্যারলেস চার্জিং ও ম্যাগসেফ অ্যাক্সেসরিজের জন্য বিল্ট-ইন ম্যাগনেট রিং মডেল বেছে নিন।',
      'সেরা ফলাফলের জন্য দক্ষ টেকনিশিয়ান ও সঠিক B-7000 বা OEM আঠা ব্যবহার করুন।',
    ],
    pointsEn: [
      'Confirm your exact model under Settings → General → About before selecting a rear glass.',
      'Big-hole camera cutouts make installation faster without removing steel camera bezels.',
      'Select MagSafe-ready back glass versions to keep wireless charging and magnets working properly.',
      'Use proper adhesive and experienced technician installation for a clean factory-like seal.',
    ],
    ctaBn: 'আইফোন ব্যাক পার্ট দেখুন',
    ctaEn: 'Browse iPhone Parts',
    targetCat: 'iphone_parts',
    targetSubCat: 'iphone_back',
  },
  {
    id: 'audio-comparison-guide',
    tagBn: 'অডিও তুলনা',
    tagEn: 'Audio Guide',
    titleBn: 'ওয়্যার্ড ইয়ারফোন বনাম ANC ইয়ারবাডস: কোনটি আপনার জন্য সেরা?',
    titleEn: 'Wired Earphones vs ANC Earbuds: Which Fits Your Daily Routine?',
    excerptBn:
      'মিউজিক, অফিস কল, গেমিং ও জিমের জন্য ল্যাটেন্সি, ব্যাটারি এবং সাউন্ড কোয়ালিটির সহজ তুলনা।',
    excerptEn:
      'A quick breakdown of latency, battery life, comfort, and call clarity across audio styles.',
    readTimeBn: '৩ মিনিট পড়ুন',
    readTimeEn: '3 min read',
    img: '/src/assets/images/prod_earbuds_1798612674004.jpg',
    pointsBn: [
      'প্রতিযোগিতামূলক গেমিং ও জিরো-ল্যাটেন্সির জন্য ওয়্যার্ড IEM বা ৩.৫মিমি ইয়ারফোন সেরা।',
      'যাতায়াত ও অফিসের কোলাহল কমাতে ৩২dB–৪২dB ANC ইয়ারবাডস সবচেয়ে আরামদায়ক।',
      'লং কল ও মিটিংয়ের জন্য ENC ডুয়াল-মাইক ইয়ারবাডস ব্যাকগ্রাউন্ড নয়েজ পরিষ্কার করে।',
      'ফোনে ৩.৫মিমি জ্যাক না থাকলে Type-C বা ব্লুটুথ অপশন বেছে নিন।',
    ],
    pointsEn: [
      'Wired earphones and IEM monitors offer zero latency and punchy sound for gaming and music.',
      'ANC wireless earbuds (32dB–42dB) shine during commutes and noisy office hours.',
      'Dual-mic ENC noise cancellation keeps your voice crisp on phone and video calls.',
      'Check if your phone needs a Type-C wired model or wireless Bluetooth earbuds.',
    ],
    ctaBn: 'অডিও কালেকশন দেখুন',
    ctaEn: 'Explore Audio Gear',
    targetCat: 'audio',
    targetSubCat: null,
  },
];

interface HomeGuidesSectionProps {
  lang: Lang;
  onOpenCatalog: (category?: FilterCategory, query?: string, subCat?: SubCategory | null) => void;
}

export function HomeGuidesSection({ lang, onOpenCatalog }: HomeGuidesSectionProps) {
  const [activeGuide, setActiveGuide] = useState<GuideItem | null>(null);

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 pb-14">
      <RevealOnScroll variant="up">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-brand-orange uppercase tracking-wider mb-1">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'স্মার্ট বায়িং গাইড' : 'Smart Buying Guides'}</span>
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {lang === 'bn'
                ? 'কেনার আগে জেনে নিন — বিশেষজ্ঞ টিপস'
                : 'Read Before You Buy — Quick Expert Tips'}
            </h2>
            <span className="heading-accent-bar" aria-hidden="true" />
          </div>
        </div>
      </RevealOnScroll>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {BUYING_GUIDES.map((guide, idx) => (
          <RevealOnScroll key={guide.id} variant="up" delay={idx * 70} className="h-full">
            <article className="h-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden flex flex-col hover:border-brand-navy transition-colors group">
              <button
                type="button"
                onClick={() => setActiveGuide(guide)}
                className="relative w-full aspect-[16/10] overflow-hidden bg-light-surface-container-low cursor-pointer block"
              >
                <ZoomableImage
                  src={guide.img}
                  alt={lang === 'bn' ? guide.titleBn : guide.titleEn}
                  zoomScale={1.12}
                  lang={lang}
                  className="w-full h-full object-cover"
                />
                <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm shadow-sm">
                  {lang === 'bn' ? guide.tagBn : guide.tagEn}
                </span>
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <div className="inline-flex items-center gap-1.5 text-label-sm text-light-on-surface-variant font-label">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{lang === 'bn' ? guide.readTimeBn : guide.readTimeEn}</span>
                  </div>
                  <h3 className="font-headline text-title-lg text-light-on-surface leading-snug group-hover:text-light-primary transition-colors">
                    {lang === 'bn' ? guide.titleBn : guide.titleEn}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2">
                    {lang === 'bn' ? guide.excerptBn : guide.excerptEn}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/60">
                  <button
                    type="button"
                    onClick={() => setActiveGuide(guide)}
                    className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline cursor-pointer"
                  >
                    <span>{lang === 'bn' ? 'গাইড পড়ুন' : 'Read Guide'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCatalog(guide.targetCat, '', guide.targetSubCat)}
                    className="font-label text-label-sm text-light-secondary hover:underline cursor-pointer"
                  >
                    {lang === 'bn' ? 'পণ্য দেখুন' : 'Shop Now'}
                  </button>
                </div>
              </div>
            </article>
          </RevealOnScroll>
        ))}
      </div>

      {/* Reading Modal */}
      {activeGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-modal-title"
          onClick={() => setActiveGuide(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-drawer-in w-full max-w-2xl rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shadow-xl max-h-[90vh] flex flex-col"
          >
            <div className="relative h-52 sm:h-60 bg-light-surface-container-low shrink-0">
              <img
                src={activeGuide.img}
                alt={lang === 'bn' ? activeGuide.titleBn : activeGuide.titleEn}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Close guide'}
                onClick={() => setActiveGuide(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-light-surface-container-lowest/92 text-light-on-surface border border-light-outline-variant flex items-center justify-center cursor-pointer hover:bg-light-primary hover:text-light-on-primary transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-brand-orange/15 text-light-secondary font-label text-label-sm">
                  {lang === 'bn' ? activeGuide.tagBn : activeGuide.tagEn}
                </span>
                <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {lang === 'bn' ? activeGuide.readTimeBn : activeGuide.readTimeEn}
                </span>
              </div>

              <h3
                id="guide-modal-title"
                className="font-headline text-headline-md text-light-on-surface leading-snug"
              >
                {lang === 'bn' ? activeGuide.titleBn : activeGuide.titleEn}
              </h3>

              <p className="font-body text-body-lg text-light-on-surface-variant">
                {lang === 'bn' ? activeGuide.excerptBn : activeGuide.excerptEn}
              </p>

              <ul className="flex flex-col gap-2.5 bg-light-surface-container-low rounded-xl p-4 border border-light-outline-variant">
                {(lang === 'bn' ? activeGuide.pointsBn : activeGuide.pointsEn).map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5 font-body text-body-md text-light-on-surface">
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveGuide(null)}
                  className="px-4 py-2 rounded-md border border-light-outline-variant font-label text-label-md text-light-on-surface cursor-pointer"
                >
                  {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const { targetCat, targetSubCat } = activeGuide;
                    setActiveGuide(null);
                    onOpenCatalog(targetCat, '', targetSubCat);
                  }}
                  className="btn-shimmer inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
                >
                  <span>{lang === 'bn' ? activeGuide.ctaBn : activeGuide.ctaEn}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
