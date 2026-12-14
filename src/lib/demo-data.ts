import type { AgriUpdate, Guide, Product, ProductCategory } from "@/types/content";

/**
 * Explicit preview fixtures used only when the Laravel API is not connected.
 * Keep this file separate from UI components.
 */
export const DEMO_CATEGORIES: ProductCategory[] = [
  {
    id: "cat-pots",
    slug: "pots",
    name: "টব ও প্ল্যান্টার",
    imageUrl: "/images/product-clay-pot.jpg",
    imageAlt: "বিভিন্ন মাপের পোড়ামাটির টব ও প্ল্যান্টার",
  },
  {
    id: "cat-soil",
    slug: "soil",
    name: "মাটি ও মিক্স",
    imageUrl: "/images/product-potting-soil.jpg",
    imageAlt: "জৈব সার ও কোকোপিট মিশ্রিত টবের মাটি",
  },
  {
    id: "cat-tools",
    slug: "tools",
    name: "বাগানের টুল",
    imageUrl: "/images/product-pruning-shears.jpg",
    imageAlt: "গাছ কাটার কাঁচি ও বাগানের সরঞ্জাম",
  },
  {
    id: "cat-care-kits",
    slug: "care-kits",
    name: "যত্নের কীট",
    imageUrl: "/images/category-care-kits.jpg",
    imageAlt: "গাছের পরিচর্যার স্প্রে, নিম তেল ও জৈব সার কীট",
  },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: "prod-clay-pot",
    slug: "matir-tob",
    sku: "KS-POT-101",
    brand: "কৃষিসেবা মৃৎশিল্প",
    name: "১০ ইঞ্চি পোড়ামাটির টব",
    categorySlug: "pots",
    cropTypes: ["ছাদবাগান", "সবজি ও মরিচ", "ফুলের গাছ"],
    priceBdt: 180,
    originalPriceBdt: 220,
    stockCount: 24,
    rating: 4.8,
    reviewCount: 24,
    imageUrl: "/images/product-clay-pot.jpg",
    imageAlt: "বাগানের জন্য পরিষ্কার পোড়ামাটির টব",
    galleryImages: [
      { url: "/images/product-clay-pot.jpg", alt: "১০ ইঞ্চি পোড়ামাটির টবের সম্মুখ দৃশ্য" },
      { url: "/images/guide-rooftop-chili.jpg", alt: "ছাদবাগানে মাটির টবে রোপণকৃত মরিচ গাছ" },
      { url: "/images/product-potting-soil.jpg", alt: "মাটির টবের উপযোগী জৈব পটিং মিক্স" },
    ],
    variants: ["৮ ইঞ্চি", "১০ ইঞ্চি", "১২ ইঞ্চি"],
    variantItems: [
      { id: "var-pot-8", sku: "KS-POT-101-8", attributeType: "size", label: "৮ ইঞ্চি", priceBdt: 140, stockCount: 10 },
      { id: "var-pot-10", sku: "KS-POT-101-10", attributeType: "size", label: "১০ ইঞ্চি", priceBdt: 180, stockCount: 24 },
      { id: "var-pot-12", sku: "KS-POT-101-12", attributeType: "size", label: "১২ ইঞ্চি", priceBdt: 250, stockCount: 8 },
    ],
    shortDescription:
      "ছাদবাগান ও বারান্দার গাছের শিকড়ে বাতাস চলাচলের জন্য উপযোগী পোড়ামাটির টব।",
    details: [
      "প্রাকৃতিক পোড়ামাটি হওয়ায় অতিরিক্ত পানি সহজে বাষ্পীভূত হয় এবং শিকড় পচা রোধ করে।",
      "নিচে পানি নিষ্কাশনের জন্য সঠিক মাপের ছিদ্র রয়েছে।",
      "মরিচ, টমেটো, ফুল ও ভেষজ গাছের জন্য অত্যন্ত উপযোগী।",
    ],
    unitLabel: "প্রতি পিস",
  },
  {
    id: "prod-potting-soil",
    slug: "potting-mix",
    sku: "KS-SOL-204",
    brand: "কৃষিসেবা অর্গানিক",
    name: "রেডি জৈব পটিং মিক্স (৫ কেজি)",
    categorySlug: "soil",
    cropTypes: ["ছাদবাগান", "সবজি ও মরিচ", "ফুলের গাছ", "ইনডোর প্ল্যান্ট"],
    priceBdt: 280,
    originalPriceBdt: 320,
    stockCount: 18,
    rating: 4.9,
    reviewCount: 31,
    imageUrl: "/images/product-potting-soil.jpg",
    imageAlt: "জৈব সার ও কোকোপিট মিশ্রিত প্রস্তুত পটিং মিক্স",
    galleryImages: [
      { url: "/images/product-potting-soil.jpg", alt: "প্রস্তুত জৈব পটিং মিক্স ও প্যাকেট" },
      { url: "/images/product-clay-pot.jpg", alt: "টবে ভর্তির উপযোগী হালকা মাটি" },
      { url: "/images/guide-rooftop-chili.jpg", alt: "পটিং মিক্সে বেড়ে ওঠা সুস্থ চারা" },
    ],
    variants: ["৫ কেজি", "১০ কেজি"],
    variantItems: [
      { id: "var-soil-5", sku: "KS-SOL-204-5KG", attributeType: "weight", label: "৫ কেজি", priceBdt: 280, stockCount: 18 },
      { id: "var-soil-10", sku: "KS-SOL-204-10KG", attributeType: "weight", label: "১০ কেজি", priceBdt: 520, stockCount: 12 },
    ],
    shortDescription:
      "দোআঁশ মাটি, ভার্মি কম্পোস্ট ও কোকোপিট মিশ্রিত ঝরঝরে প্রস্তুত মাটি।",
    details: [
      "হালকা ও ঝরঝরে মিশ্রণ, যা ছাদের ওজন কম রাখে এবং পানি ধরে রাখে।",
      "উন্নত মানের ভার্মি কম্পোস্ট, কোকোপিট ও হাড়ের গুঁড়ার সুষম অনুপাত।",
      "প্যাকেট খোলার পর সরাসরি টবে ব্যবহার করা যায়।",
    ],
    unitLabel: "৫ কেজি প্যাকেট",
  },
  {
    id: "prod-pruning-shears",
    slug: "chatai-kachi",
    sku: "KS-TOL-302",
    brand: "কৃষিসেবা টুলস",
    name: "স্টেইনলেস স্টিল ছাঁটাই কাঁচি",
    categorySlug: "tools",
    cropTypes: ["ছাদবাগান", "ফুলের গাছ", "সবজি ও মরিচ"],
    priceBdt: 450,
    stockCount: 12,
    rating: 4.7,
    reviewCount: 18,
    imageUrl: "/images/product-pruning-shears.jpg",
    imageAlt: "লাল হাতলযুক্ত স্টেইনলেস স্টিলের গাছ ছাঁটাই কাঁচি",
    galleryImages: [
      { url: "/images/product-pruning-shears.jpg", alt: "স্টেইনলেস স্টিল ছাঁটাই কাঁচি" },
      { url: "/images/guide-leaf-spot.jpg", alt: "আক্রান্ত পাতা ছাঁটাইয়ের আগে পরীক্ষা" },
      { url: "/images/category-care-kits.jpg", alt: "বাগানের অন্যান্য পরিচর্যা সরঞ্জাম" },
    ],
    variants: ["স্ট্যান্ডার্ড"],
    shortDescription:
      "শুকনো ডাল ও রোগাক্রান্ত পাতা ছাঁটাইয়ের জন্য ধারালো স্টেইনলেস স্টিল প্রুনিং কাঁচি।",
    details: [
      "মরিচারোধী স্টেইনলেস স্টিল ব্লেড ও নিরাপদ লকিং সিস্টেম।",
      "নরম গ্রিপযুক্ত হাতল, দীর্ঘক্ষণ ব্যবহারে হাতে চাপ পড়ে না।",
      "ব্যবহারের আগে ও পরে পরিষ্কার কাপড়ে মুছে জীবাণুমুক্ত রাখা সহজ।",
    ],
    unitLabel: "প্রতিটি",
  },
  {
    id: "prod-care-kit",
    slug: "gacher-jatner-kit",
    sku: "KS-KIT-401",
    brand: "কৃষিসেবা কেয়ার",
    name: "হোম গার্ডেন স্টার্টার কেয়ার কীট",
    categorySlug: "care-kits",
    cropTypes: ["ছাদবাগান", "ইনডোর প্ল্যান্ট", "সবজি ও মরিচ"],
    priceBdt: 520,
    originalPriceBdt: 600,
    stockCount: 9,
    rating: 4.8,
    reviewCount: 14,
    imageUrl: "/images/category-care-kits.jpg",
    imageAlt: "গাছের যত্নের স্প্রে বোতল, নিম তেল, জৈব খাবার ও গ্লাভস",
    galleryImages: [
      { url: "/images/category-care-kits.jpg", alt: "সম্পূর্ণ হোম গার্ডেনিং কেয়ার কীট" },
      { url: "/images/guide-leaf-spot.jpg", alt: "পাতার প্রাথমিক যত্নে ব্যবহারযোগ্য" },
      { url: "/images/guide-rooftop-chili.jpg", alt: "সুস্থ ছাদবাগানের নিয়মিত পরিচর্যা" },
    ],
    variants: ["৫০০ মি.লি. কীট", "১ লিটার ফ্যামিলি কীট"],
    variantItems: [
      { id: "var-kit-500", sku: "KS-KIT-401-500ML", attributeType: "volume_liter", label: "৫০০ মি.লি. কীট", priceBdt: 520, stockCount: 9 },
      { id: "var-kit-1l", sku: "KS-KIT-401-1L", attributeType: "volume_liter", label: "১ লিটার ফ্যামিলি কীট", priceBdt: 890, stockCount: 5 },
    ],
    shortDescription:
      "ঘরোয়া বাগানের নিয়মিত পরিচর্যার জন্য মিস্ট স্প্রে, জৈব উপাদান ও বাগানের গ্লাভস সেট।",
    details: [
      "১টি ৫০০ মি.লি. ফাইন মিস্ট স্প্রে বোতল ও ১ জোড়া টেকসই গ্লাভস।",
      "জৈব পরিচর্যা উপাদান ও সহজ বাংলা ব্যবহার নির্দেশিকা।",
      "নতুন ছাদবাগানী ও বারান্দার বাগানের জন্য আদর্শ কম্বো।",
    ],
    unitLabel: "সম্পূর্ণ সেট",
  },
  {
    id: "prod-vermicompost",
    slug: "vermi-compost-3kg",
    sku: "KS-SOL-209",
    brand: "কৃষিসেবা অর্গানিক",
    name: "খাঁটি ভার্মি কম্পোস্ট (কেঁচো সার)",
    categorySlug: "soil",
    cropTypes: ["ছাদবাগান", "সবজি ও মরিচ", "ফুলের গাছ"],
    priceBdt: 160,
    stockCount: 30,
    rating: 4.9,
    reviewCount: 42,
    imageUrl: "/images/product-potting-soil.jpg",
    imageAlt: "গাছের পুষ্টির জন্য ঝরঝরে ভার্মি কম্পোস্ট সার",
    galleryImages: [
      { url: "/images/product-potting-soil.jpg", alt: "ভার্মি কম্পোস্ট জৈব সার" },
      { url: "/images/guide-rooftop-chili.jpg", alt: "সবজি গাছে ভার্মি কম্পোস্টের ব্যবহার" },
    ],
    variants: ["৩ কেজি", "৫ কেজি"],
    variantItems: [
      { id: "var-vermi-3", sku: "KS-SOL-209-3KG", attributeType: "weight", label: "৩ কেজি", priceBdt: 160, stockCount: 30 },
      { id: "var-vermi-5", sku: "KS-SOL-209-5KG", attributeType: "weight", label: "৫ কেজি", priceBdt: 250, stockCount: 15 },
    ],
    shortDescription:
      "গাছের দ্রুত বৃদ্ধি ও মাটির উর্বরতা বাড়াতে ১০০% প্রাকৃতিক ও গন্ধহীন কেঁচো সার।",
    details: [
      "সঠিক আর্দ্রতায় প্রস্তুতকৃত ও চালনিতে চালা ঝরঝরে জৈব সার।",
      "ফুল ও ফল ধরা গাছে প্রতি ১৫ দিন পরপর ব্যবহার করা যায়।",
    ],
    unitLabel: "৩ কেজি ব্যাগ",
  },
  {
    id: "prod-terracotta-set",
    slug: "terracotta-pot-set-3",
    sku: "KS-POT-108",
    brand: "কৃষিসেবা মৃৎশিল্প",
    name: "বারান্দা প্ল্যান্টার টব সেট (৩ পিস)",
    categorySlug: "pots",
    cropTypes: ["ইনডোর প্ল্যান্ট", "ফুলের গাছ"],
    priceBdt: 490,
    originalPriceBdt: 540,
    stockCount: 15,
    rating: 4.7,
    reviewCount: 19,
    imageUrl: "/images/product-clay-pot.jpg",
    imageAlt: "বারান্দার জন্য ৩টি মাঝারি মাটির টবের সেট",
    galleryImages: [
      { url: "/images/product-clay-pot.jpg", alt: "৩টি মাটির টবের সেট" },
      { url: "/images/category-care-kits.jpg", alt: "ইনডোর প্ল্যান্ট কেয়ার" },
    ],
    variants: ["৩ পিস সেট"],
    shortDescription:
      "বারান্দা বা জানালার পাশে ফুল ও ইনডোর গাছ সাজানোর জন্য ৩টি মাঝারি মাপের মাটির টব।",
    details: [
      "মানি প্ল্যান্ট, পুদিনা, ধনেপাতা ও মৌসুমি ফুলের জন্য উপযোগী।",
      "মসৃণ ফিনিশ ও মজবুত বডি।",
    ],
    unitLabel: "৩ পিস সেট",
  },
];

export const DEMO_GUIDES: Guide[] = [
  {
    id: "guide-leaf-spot",
    slug: "lotar-patay-dag",
    title: "লতার পাতায় দাগ কেন হয়?",
    summary: "সম্ভাব্য কারণ ও সহজ যত্ন",
    category: "রোগবালাই",
    imageUrl: "/images/guide-leaf-spot.jpg",
    imageAlt: "হলুদ ও বাদামি দাগযুক্ত গাছের পাতা হাতে ধরে রাখা দৃশ্য",
    publishedAt: "2026-01-10",
    readTimeMinutes: 4,
    contentParagraphs: [
      "মরিচ, শসা, লাউ বা লতানো গাছের পাতায় হলুদ বা বাদামি দাগ দেখা দিলে তা সাধারণত ছত্রাকজনিত সংক্রমণ, অতিরিক্ত আর্দ্রতা অথবা পুষ্টির ঘাটতির প্রাথমিক লক্ষণ হতে পারে।",
      "অনেক সময় বিকেলে বা সন্ধ্যায় সরাসরি পাতায় পানি দিলে রাতে পাতা ভেজা থাকে, যা দাগ ছড়াতে সাহায্য করে। তাই সবসময় সকালের দিকে গাছের গোড়ায় পানি দেওয়া উত্তম।",
      "আক্রান্ত পাতা বেশি হলে পরিষ্কার কাঁচি দিয়ে সেগুলো কেটে বাগান থেকে সরিয়ে ফেলুন যাতে সুস্থ পাতায় না ছড়ায়।",
    ],
    tips: [
      "সকালে রোদ ওঠার পর শুধু গাছের গোড়ায় পানি দিন, পাতা ভেজাবেন না।",
      "দুটি টবের মাঝে পর্যাপ্ত দূরত্ব রাখুন যাতে বাতাস চলাচল করতে পারে।",
      "তীব্র দাগ ছড়িয়ে পড়লে ছাঁটাইয়ের পর জৈব বা কৃষি কর্মকর্তার পরামর্শ অনুযায়ী ব্যবস্থা নিন।",
    ],
    status: "published",
  },
  {
    id: "guide-potting-soil",
    slug: "tobe-gacher-mati",
    title: "টবে গাছের মাটি কেমন হবে?",
    summary: "দ্রুত নিকাশ ও জৈব সার তৈরি",
    category: "মাটি ও সার",
    imageUrl: "/images/product-potting-soil.jpg",
    imageAlt: "টবে গাছ লাগানোর উপযোগী ঝরঝরে জৈব মাটি",
    publishedAt: "2026-01-08",
    readTimeMinutes: 5,
    contentParagraphs: [
      "টবের গাছ সুস্থ রাখতে হলে মাটি অবশ্যই হালকা, ঝরঝরে এবং পানি নিষ্কাশন-উপযোগী হতে হবে। শক্ত বা এঁটেল মাটিতে পানি জমে থাকলে শিকড় পচে যেতে পারে।",
      "আদর্শ টবের মাটির জন্য ২ ভাগ বেলে-দোআঁশ মাটি, ১ ভাগ ভালোভাবে পচানো গোবর বা ভার্মি কম্পোস্ট এবং ১ ভাগ কোকোপিট বা মোটা বালু মিশিয়ে নিতে পারেন।",
      "মাটি তৈরির পর ২-৩ দিন হালকা রোদে শুকিয়ে নিলে ক্ষতিকর জীবাণু কমে যায় এবং চারা রোপণের জন্য নিরাপদ হয়।",
    ],
    tips: [
      "টবের নিচের ছিদ্রের ওপর খোলামকুচি বা ইটের ছোট টুকরো দিয়ে পানি নিকাশের পথ খোলা রাখুন।",
      "প্রতি ১৫-২০ দিন পরপর টবের ওপরের মাটি হালকা খুঁচিয়ে দিন এবং অল্প কম্পোস্ট যোগ করুন।",
    ],
    status: "published",
  },
  {
    id: "guide-rooftop-chili",
    slug: "chadbagane-morich-chash",
    title: "ছোট বারান্দায় ও ছাদে মরিচ চাষ",
    summary: "টব নির্বাচন, রোদ ও নিয়মিত পানি দেওয়ার সহজ নিয়ম",
    category: "ছাদবাগান",
    imageUrl: "/images/guide-rooftop-chili.jpg",
    imageAlt: "ছাদবাগানের টবে লাল ও সবুজ মরিচ ধরা সুস্থ মরিচ গাছ",
    publishedAt: "2026-01-05",
    readTimeMinutes: 5,
    contentParagraphs: [
      "ছোট বারান্দা বা ছাদে মরিচ চাষ সবচেয়ে সহজ ও লাভজনক। ১০ থেকে ১২ ইঞ্চি মাটির টব বা জিও ব্যাগে একটি সুস্থ মরিচ গাছ থেকেই কয়েক মাস ধরে ফলন পাওয়া যায়।",
      "মরিচ গাছের ভালো ফুল ও ফল ধরার জন্য দিনে অন্তত ৫-৬ ঘণ্টা সরাসরি সূর্যের আলো প্রয়োজন। বারান্দায় রোদ কম হলে এমন জায়গায় টব রাখুন যেখানে সকালের রোদ বেশি পাওয়া যায়।",
      "ফুল আসার সময় মাটি একেবারে শুকিয়ে যেতে দেবেন না, আবার অতিরিক্ত কাদাও করবেন না।",
    ],
    tips: [
      "গাছ কিছুটা বড় হলে ডগা সামান্য ছাঁটাই করলে নতুন শাখা বাড়ে ও ফলন বেশি হয়।",
      "পাতা কুঁকড়ে গেলে নিয়মিত পাতার নিচের দিক পরীক্ষা করুন।",
    ],
    status: "published",
  },
  {
    id: "guide-draft-example",
    slug: "auto-draft-tomato-care",
    title: "টমেটো গাছের খসড়া গাইড (অপ্রকাশিত)",
    summary: "স্বয়ংক্রিয়ভাবে তৈরি খসড়া — পর্যালোচনা না হওয়া পর্যন্ত প্রদর্শিত হবে না।",
    category: "খসড়া",
    imageUrl: "/images/guide-rooftop-chili.jpg",
    imageAlt: "টমেটো গাছ",
    publishedAt: "2026-01-12",
    readTimeMinutes: 3,
    contentParagraphs: ["খসড়া অনুচ্ছেদ।"],
    tips: ["খসড়া টিপস।"],
    status: "draft",
  },
];

export const DEMO_UPDATES: AgriUpdate[] = [
  {
    id: "update-fao-urban",
    slug: "shohore-shobujayon-fao",
    title: "শহরে সবুজায়ন ও ছাদবাগানে স্মার্ট পানি ব্যবস্থাপনা",
    summary:
      "নগর ও ছাদবাগানে নিরাপদ সবজি উৎপাদনে পরিমিত সেচ ও জৈব সার ব্যবহারের নতুন নির্দেশিকা প্রকাশ করেছে FAO।",
    whatChanged:
      "ছাদ ও বারান্দার টবে অতিরিক্ত সেচ কমিয়ে আর্দ্রতা ধরে রাখার সহজ ড্রিপ ও মালচিং পদ্ধতির ওপর গুরুত্ব দেওয়া হয়েছে।",
    whoItAffects: "ঢাকা ও অন্যান্য শহরের ছাদবাগানী, বারান্দার বাগানী এবং ক্ষুদ্র নার্সারি।",
    practicalTakeaway:
      "সকালে গাছের গোড়ায় পরিমিত পানি দিন এবং মাটির ওপরে শুকনো পাতা বা কোকোপিটের হালকা স্তর রাখুন।",
    sourceName: "FAO",
    publishedAt: "2026-01-12",
  },
  {
    id: "update-cgiar-climate",
    slug: "jolobayu-shohonsheel-shobji-cgiar",
    title: "জলবায়ু ও তাপ-সহনশীল সবজি চাষে নতুন গবেষণা",
    summary:
      "তাপমাত্রা ও আর্দ্রতার পরিবর্তনেও ভালো ফলন দেয় এমন মরিচ ও টমেটোর জাত নিয়ে নতুন তথ্য প্রকাশ করেছে CGIAR।",
    whatChanged:
      "হঠাৎ গরম বা বর্ষায় ফুল ঝরে যাওয়া রোধে সহনশীল জাত ও হালকা ছায়াজালের কার্যকারিতা তুলে ধরা হয়েছে।",
    whoItAffects: "বসতবাড়ি ও ছাদে মরিচ, টমেটো ও শিম জাতীয় সবজি চাষিরা।",
    practicalTakeaway:
      "অতিরিক্ত রোদে দুপুরে টবের গাছের ওপর হালকা গ্রিন-শেড নেট ব্যবহার করলে ফুল ঝরা কমে।",
    sourceName: "CGIAR",
    publishedAt: "2026-01-11",
  },
  {
    id: "update-dae-leaf-care",
    slug: "dae-winter-vegetable-care",
    title: "শীতকালীন সবজি ও মরিচ গাছের পাতা কুঁকড়ানো প্রতিরোধ",
    summary:
      "আবহাওয়া পরিবর্তনের সময় রস-শোষক পোকা ও পাতার দাগ নিয়ন্ত্রণে প্রাথমিক সতর্কতা জানিয়েছে কৃষি সম্প্রসারণ অধিদপ্তর।",
    whatChanged:
      "রাসায়নিক স্প্রের আগে আক্রান্ত পাতা আলাদা করা এবং নিয়মিত পাতার নিচের অংশ পর্যবেক্ষণের পরামর্শ দেওয়া হয়েছে।",
    whoItAffects: "ছাদবাগানী ও মৌসুমি সবজি চাষি।",
    practicalTakeaway:
      "সপ্তাহে অন্তত ২ দিন কচি পাতার নিচের দিক পরীক্ষা করুন এবং প্রয়োজনে ছবি তুলে প্রাথমিক লক্ষণ যাচাই করুন।",
    sourceName: "DAE",
    publishedAt: "2026-01-09",
  },
  {
    id: "update-bamis-weather",
    slug: "bamis-agro-weather-advisory",
    title: "কুয়াশা ও আর্দ্র আবহাওয়ায় বাগান পরিচর্যায় সতর্কতা",
    summary:
      "সকালের ঘন কুয়াশা ও উচ্চ আর্দ্রতায় ছত্রাকজনিত রোগ এড়াতে সেচ ও ছাঁটাইয়ের সময়সূচি সমন্বয়ের পরামর্শ।",
    whatChanged:
      "সন্ধ্যার বদলে রোদ ওঠার পর পানি দেওয়া এবং ঘন ডালপালা হালকা ছাঁটাই করার নির্দেশনা দেওয়া হয়েছে।",
    whoItAffects: "সারা দেশের ঘরোয়া বাগানী ও নার্সারি উদ্যোক্তা।",
    practicalTakeaway:
      "কুয়াশাচ্ছন্ন দিনে গাছে অতিরিক্ত পানি দেবেন না এবং টবের মাঝে বাতাস চলাচলের জায়গা রাখুন।",
    sourceName: "BAMIS",
    publishedAt: "2026-01-07",
  },
];
