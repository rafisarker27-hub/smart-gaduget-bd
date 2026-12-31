import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Star,
  Truck,
  Wallet,
} from 'lucide-react';
import { formatCount } from '../data/products';
import { FilterCategory, Lang, Product, StoreSettings } from '../types';
import { RevealOnScroll } from './RevealOnScroll';

interface HomeTrustSectionsProps {
  lang: Lang;
  products: Product[];
  settings?: StoreSettings;
  onOpenCatalog: (category?: FilterCategory) => void;
  onOpenProduct: (product: Product) => void;
  onOpenTrack?: () => void;
}

export function HomeTrustSections({
  lang,
  products,
  settings,
  onOpenCatalog,
  onOpenProduct,
  onOpenTrack,
}: HomeTrustSectionsProps) {
  const [openFaq, setOpenFaq] = useState<number>(0);

  const whatsappDigits = (settings?.whatsapp || '8801700000000').replace(/\D/g, '');
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    lang === 'bn'
      ? 'আসসালামু আলাইকুম, Smart Gadget BD থেকে একটি পণ্য সম্পর্কে জানতে চাই।'
      : 'Hello Smart Gadget BD, I would like to ask about a product.'
  )}`;

  const pillars = [
    {
      icon: Truck,
      titleBn: 'দ্রুত হোম ডেলিভারি',
      titleEn: 'Fast Nationwide Delivery',
      descBn: `ঢাকা সিটিতে ২৪ ঘণ্টায় (৳${formatCount(settings?.deliveryInsideDhaka ?? 60, 'bn')}) এবং সারাদেশে ২–৩ কার্যদিবসে নিরাপদ ডেলিভারি।`,
      descEn: `24-hour express in Dhaka (৳${settings?.deliveryInsideDhaka ?? 60}) and 2–3 business days anywhere in Bangladesh.`,
    },
    {
      icon: ShieldCheck,
      titleBn: 'অরিজিনাল পণ্য ও ওয়ারেন্টি',
      titleEn: 'Authentic & Official Warranty',
      descBn: 'প্রতিটি পণ্য কোয়ালিটি চেক করে পাঠানো হয় এবং ৬ থেকে ১৮ মাসের অফিসিয়াল ওয়ারেন্টি সুবিধা থাকে।',
      descEn: 'Every unit passes inspection before dispatch and carries 6–18 months of warranty coverage.',
    },
    {
      icon: Wallet,
      titleBn: 'ক্যাশ অন ডেলিভারি সুবিধা',
      titleEn: 'Easy Cash on Delivery',
      descBn: 'পণ্য হাতে পেয়ে যাচাই করে পেমেন্ট করুন, অথবা বিকাশ ও নগদের মাধ্যমে দ্রুত অর্ডার কনফার্ম করুন।',
      descEn: 'Inspect your parcel at your doorstep with COD, or pay quickly via bKash and Nagad.',
    },
    {
      icon: PackageCheck,
      titleBn: 'রিয়েল-টাইম অর্ডার ট্র্যাকিং',
      titleEn: 'Live Order Tracking',
      descBn: 'অর্ডার আইডি ও মোবাইল নম্বর দিয়ে যেকোনো সময় আপনার পার্সেলের বর্তমান অবস্থা সরাসরি দেখুন।',
      descEn: 'Track confirmation, dispatch, and delivery status anytime with your Order ID and phone number.',
    },
  ];

  const testimonials = [
    {
      nameBn: 'তানভীর আহমেদ',
      nameEn: 'Tanvir Ahmed',
      cityBn: 'উত্তরা, ঢাকা',
      cityEn: 'Uttara, Dhaka',
      rating: 5,
      quoteBn:
        'বাইক রাইডিংয়ের জন্য ৪কে অ্যাকশন ক্যামেরা অর্ডার করেছিলাম। মাত্র ২০ ঘণ্টার মধ্যে হাতে পেয়েছি, ভিডিও কোয়ালিটি ও মাউন্ট কিট একদম দারুণ!',
      quoteEn:
        'Ordered a 4K action camera kit for bike rides. Delivered to Uttara in 20 hours and the mount accessories were super sturdy.',
      product: products.find((p) => p.subCat === 'action_camera') || products[0],
    },
    {
      nameBn: 'নুসরাত জাহান',
      nameEn: 'Nusrat Jahan',
      cityBn: 'আগ্রাবাদ, চট্টগ্রাম',
      cityEn: 'Agrabad, Chattogram',
      rating: 5,
      quoteBn:
        'আইফোন ব্যাক গ্লাস পার্টটা একদম নিখুঁত ফিটিং হয়েছে। প্যাকেজিং খুবই নিরাপদ ছিল, কোনো স্ক্র্যাচ ছাড়াই চট্টগ্রামে পৌঁছেছে।',
      quoteEn:
        'The iPhone back glass replacement fit cleanly with zero gaps. Packaging was very protective and arrived in Chattogram spotless.',
      product: products.find((p) => p.subCat === 'iphone_back') || products[1] || products[0],
    },
    {
      nameBn: 'রাশেদুল ইসলাম',
      nameEn: 'Rashedul Islam',
      cityBn: 'জিন্দাবাজার, সিলেট',
      cityEn: 'Zindabazar, Sylhet',
      rating: 5,
      quoteBn:
        'EID10 কুপন কোড ব্যবহার করে ভালো ডিসকাউন্ট পেয়েছি। ক্যাশ অন ডেলিভারিতে চেক করে নিয়েছি—সাউন্ড কোয়ালিটি ও ব্যাটারি ব্যাকআপ অসাধারণ।',
      quoteEn:
        'Used the EID10 promo code for an instant discount and verified the parcel on delivery. Great sound clarity and battery life.',
      product: products.find((p) => p.subCat === 'earbuds') || products[2] || products[0],
    },
  ];

  const faqs = [
    {
      qBn: 'ঢাকা ও ঢাকার বাইরে ডেলিভারি হতে কত সময় লাগে?',
      qEn: 'How long does delivery take inside and outside Dhaka?',
      aBn: `ঢাকা সিটির ভেতরে সাধারণত ২৪ ঘণ্টার মধ্যে (চার্জ ৳${formatCount(settings?.deliveryInsideDhaka ?? 60, 'bn')}) এবং ঢাকার বাইরে ২–৩ কার্যদিবসের মধ্যে (চার্জ ৳${formatCount(settings?.deliveryOutsideDhaka ?? 120, 'bn')}) কুরিয়ারের মাধ্যমে ডেলিভারি করা হয়।`,
      aEn: `Inside Dhaka delivery takes around 24 hours (৳${settings?.deliveryInsideDhaka ?? 60}). Outside Dhaka orders arrive within 2–3 business days (৳${settings?.deliveryOutsideDhaka ?? 120}).`,
    },
    {
      qBn: 'পণ্য হাতে পেয়ে টাকা পরিশোধ করা যাবে কি?',
      qEn: 'Can I pay with Cash on Delivery?',
      aBn: 'হ্যাঁ, সারাদেশে ক্যাশ অন ডেলিভারি সুবিধা রয়েছে। এছাড়া বিকাশ ও নগদের মাধ্যমেও পেমেন্ট করা যাবে।',
      aEn: 'Yes! Cash on Delivery is available nationwide. You can also pay easily through bKash or Nagad.',
    },
    {
      qBn: 'প্রোমো কোড বা কুপন কীভাবে ব্যবহার করব?',
      qEn: 'How do I apply a promo code?',
      aBn: 'পণ্য কার্টে যোগ করে চেকআউট পেজে যান। সেখানে প্রোমো কোড ঘরে NEW100, EID10 বা SMART15 লিখে "প্রয়োগ করুন" বাটনে ক্লিক করলেই ডিসকাউন্ট সাথে সাথে হিসাব হয়ে যাবে।',
      aEn: 'Add items to your cart and head to checkout. Enter codes like NEW100, EID10, or SMART15 into the promo box and click Apply for instant savings.',
    },
    {
      qBn: 'আইফোন ব্যাক গ্লাস বা পার্টস অর্ডারের পর ফিটিং কীভাবে করব?',
      qEn: 'Are iPhone back glass parts suitable for repair shops?',
      aBn: 'আমাদের সকল আইফোন ব্যাক গ্লাস ও স্পেয়ার পার্টস OEM প্রিসিশন কাটিংয়ের। সেরা ফলাফলের জন্য নিকটস্থ অভিজ্ঞ টেকনিশিয়ানের মাধ্যমে ফিটিং করার পরামর্শ দেওয়া হয়।',
      aEn: 'All iPhone back glass panels and spares are precision OEM-cut. For the cleanest seal, we recommend installation by an experienced technician.',
    },
    {
      qBn: 'আমার অর্ডারের বর্তমান অবস্থা কীভাবে জানব?',
      qEn: 'How can I track my order?',
      aBn: 'উপরের মেনু থেকে "ট্র্যাক" অপশনে ক্লিক করে আপনার অর্ডার আইডি এবং ব্যবহৃত মোবাইল নম্বর লিখলেই অর্ডারের সর্বশেষ স্ট্যাটাস ও ইনভয়েস দেখতে পারবেন।',
      aEn: 'Open the Track page from the top navigation bar, enter your Order ID and phone number, and view your live status and printable invoice.',
    },
  ];

  return (
    <>
      {/* 6. Full-Width Dark Navy Trust & Value Band */}
      <section className="relative bg-light-primary text-light-on-primary overflow-hidden py-14 md:py-18">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-brand-sky/18 blur-3xl animate-orb-float"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-brand-orange/16 blur-3xl animate-orb-float-alt"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <RevealOnScroll variant="up">
              <div className="flex flex-col gap-2 max-w-2xl">
                <span className="font-label text-label-md text-brand-orange tracking-wide">
                  {lang === 'bn' ? 'কেন Smart Gadget BD?' : 'Why Choose Smart Gadget BD'}
                </span>
                <h2 className="font-headline text-headline-lg md:text-display-lg text-white text-balance">
                  {lang === 'bn'
                    ? 'দ্রুত ডেলিভারি, আসল পণ্য ও নিশ্চিন্ত শপিংয়ের প্রতিশ্রুতি'
                    : 'Built for Trusted Tech Shopping Across Bangladesh'}
                </h2>
              </div>
            </RevealOnScroll>

            <div className="grid grid-cols-3 gap-5 sm:gap-8 shrink-0">
              <div className="flex flex-col">
                <span className="font-headline text-headline-lg text-brand-orange tabular-nums">
                  {formatCount(products.length, lang)}+
                </span>
                <span className="font-body text-label-md text-white/80">
                  {lang === 'bn' ? 'রেডি স্টক পণ্য' : 'Ready Products'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-headline-lg text-white tabular-nums">
                  {lang === 'bn' ? '১৮' : '18'}
                </span>
                <span className="font-body text-label-md text-white/80">
                  {lang === 'bn' ? 'ক্যাটাগরি' : 'Categories'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-headline-lg text-brand-sky tabular-nums">
                  {lang === 'bn' ? '২৪ ঘণ্টা' : '24h'}
                </span>
                <span className="font-body text-label-md text-white/80">
                  {lang === 'bn' ? 'ঢাকা এক্সপ্রেস' : 'Dhaka Express'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {pillars.map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealOnScroll key={item.titleEn} variant="up" delay={idx * 70}>
                  <div className="h-full rounded-xl border border-white/15 bg-white/6 backdrop-blur-xs p-5 flex flex-col gap-3">
                    <div className="w-11 h-11 rounded-lg bg-brand-orange/20 text-brand-orange flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-title text-title-md text-white">
                      {lang === 'bn' ? item.titleBn : item.titleEn}
                    </h3>
                    <p className="font-body text-body-md text-white/75 leading-relaxed">
                      {lang === 'bn' ? item.descBn : item.descEn}
                    </p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Customer Stories & Testimonials */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-16">
        <RevealOnScroll variant="up">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
                {lang === 'bn' ? 'ক্রেতাদের অভিজ্ঞতা ও মতামত' : 'What Buyers Are Saying'}
              </h2>
              <span className="heading-accent-bar" aria-hidden="true" />
            </div>
            <span className="font-body text-body-md text-light-on-surface-variant">
              {lang === 'bn' ? 'ঢাকা, চট্টগ্রাম ও সিলেটসহ সারাদেশ থেকে' : 'Verified shoppers from Dhaka, Chattogram & Sylhet'}
            </span>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {testimonials.map((item, idx) => (
            <RevealOnScroll key={item.nameEn} variant="up" delay={idx * 75} className="h-full">
              <article className="h-full rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-0.5 text-brand-orange">
                    {Array.from({ length: item.rating }).map((_, sIdx) => (
                      <Star key={sIdx} className="w-4 h-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                    “{lang === 'bn' ? item.quoteBn : item.quoteEn}”
                  </p>
                </div>

                <div className="pt-3 border-t border-light-outline-variant/60 flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="font-title text-label-lg text-light-on-surface">
                      {lang === 'bn' ? item.nameBn : item.nameEn}
                    </span>
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                      {lang === 'bn' ? item.cityBn : item.cityEn}
                    </span>
                  </div>
                  {item.product && (
                    <button
                      type="button"
                      onClick={() => onOpenProduct(item.product)}
                      className="text-right font-label text-label-sm text-light-primary hover:underline cursor-pointer max-w-[140px] truncate"
                    >
                      {item.product.name}
                    </button>
                  )}
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* 8. Interactive FAQ Accordion */}
      <section className="bg-light-surface-container-low/70 border-t border-light-outline-variant/80 py-12 md:py-16">
        <div className="max-w-4xl mx-auto px-4 md:px-6 flex flex-col gap-6">
          <RevealOnScroll variant="up">
            <div className="text-center flex flex-col items-center gap-1.5">
              <h2 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
                {lang === 'bn' ? 'সাধারণ জিজ্ঞাসা (FAQ)' : 'Frequently Asked Questions'}
              </h2>
              <span className="heading-accent-bar" aria-hidden="true" />
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                {lang === 'bn'
                  ? 'ডেলিভারি, পেমেন্ট, ওয়ারেন্টি ও কুপন সম্পর্কে প্রয়োজনীয় উত্তর।'
                  : 'Quick answers about shipping, COD, warranties, and promo codes.'}
              </p>
            </div>
          </RevealOnScroll>

          <div className="flex flex-col gap-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.qEn}
                  className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-light-surface-container-low/50 transition-colors"
                  >
                    <span className="font-title text-title-md text-light-on-surface">
                      {lang === 'bn' ? faq.qBn : faq.qEn}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-light-primary shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 font-body text-body-md text-light-on-surface-variant leading-relaxed border-t border-light-outline-variant/40 pt-3">
                      {lang === 'bn' ? faq.aBn : faq.aEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Final Full-Width Conversion CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-16">
        <RevealOnScroll variant="scale">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-light-primary via-brand-navy to-[#0d3b7d] text-white p-7 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-brand-orange/25 blur-3xl"
            />
            <div className="relative z-10 flex flex-col gap-2.5 max-w-2xl">
              <span className="font-label text-label-md text-brand-orange">
                {lang === 'bn' ? 'স্মার্ট শপিং শুরু করুন আজই' : 'Ready to Upgrade Your Tech?'}
              </span>
              <h2 className="font-headline text-headline-lg md:text-display-lg leading-tight text-balance">
                {lang === 'bn'
                  ? `সব ${formatCount(products.length, 'bn')}+ অরিজিনাল গ্যাজেট এখন এক ক্লিকে`
                  : `Browse All ${products.length}+ Authentic Gadgets in One Place`}
              </h2>
              <p className="font-body text-body-md text-white/85 max-w-prose">
                {lang === 'bn'
                  ? 'যেকোনো পণ্যের বিস্তারিত জানতে বা সরাসরি অর্ডার করতে হোয়াটসঅ্যাপে মেসেজ দিন অথবা পুরো ক্যাটালগ ঘুরে দেখুন।'
                  : 'Explore the complete catalog, compare specs side by side, or chat with us directly on WhatsApp.'}
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenCatalog('all')}
                className="btn-shimmer arrow-slide-group inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-brand-orange text-white hover:bg-[#ea580c] font-label text-label-lg transition-colors cursor-pointer"
              >
                <span>{lang === 'bn' ? 'ক্যাটালগ দেখুন' : 'Shop Full Catalog'}</span>
                <ArrowRight className="arrow-slide-icon w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 text-white font-label text-label-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{lang === 'bn' ? 'হোয়াটসঅ্যাপ' : 'WhatsApp'}</span>
              </a>
              {onOpenTrack && (
                <button
                  type="button"
                  onClick={onOpenTrack}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/30 bg-transparent hover:bg-white/10 text-white font-label text-label-lg transition-colors cursor-pointer"
                >
                  <span>{lang === 'bn' ? 'অর্ডার ট্র্যাক' : 'Track Order'}</span>
                </button>
              )}
            </div>
          </div>
        </RevealOnScroll>
      </section>
    </>
  );
}
