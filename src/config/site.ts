/**
 * Verified business information and default content.
 * Used as the seed source and as a fallback when the database is unavailable.
 * Do not add certifications, awards, reviews, or guarantees that the owner has not confirmed.
 */

export const SITE = {
  name: "MJC Log Cabin Repair",
  owner: "Maxime Chausse",
  domain: "mjclogcabinrepair.com",
  email: "mjclogcabinrepair@aol.com",
  phone: "(207) 631-7411",
  serviceArea: "Hudson, Maine, United States",
  serviceAreaShort: "Serving Maine",
  experienceSince: 1988,
  googleProfileUrl: "https://share.google/vJSaJtxzBCMvWVgBm",
} as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/contact", label: "Contact" },
] as const;

export const SERVICE_ICON_KEYS = ["home", "hammer", "clipboard", "droplets", "brush", "snowflake", "wrench", "trees"] as const;
export type ServiceIconKey = (typeof SERVICE_ICON_KEYS)[number];

export const SERVICE_OPTIONS = [
  "Log Home Construction",
  "Log Rot Repair",
  "Log Home Maintenance",
  "Caulking & Sealing",
  "Staining & Finishing",
  "Winter Snow Plowing",
  "Other",
] as const;

export type ServiceData = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  bullets: string[];
  image: string;
  imageAlt: string;
  icon: ServiceIconKey;
  order: number;
  published: boolean;
};

export const DEFAULT_SERVICES: ServiceData[] = [
  {
    slug: "log-home-construction",
    title: "Log Home Construction",
    summary: "Professional construction services covering all stages of log home building.",
    description:
      "Building a log home is a significant investment, and it deserves careful, hands-on craftsmanship from the first log to the final detail. With experience in log home construction dating back to 1988, I work through every stage of the build with you, taking your ideas and designs and turning them into a home built to last.",
    bullets: [
      "All stages of log home construction",
      "Project planning and construction",
      "Timber and log home craftsmanship",
      "Personalized project requirements",
    ],
    image: "/images/services/real-construction.webp",
    imageAlt: "New log home under construction by MJC, with fresh log walls and roof framing",
    icon: "home",
    order: 1,
    published: true,
  },
  {
    slug: "log-rot-repair",
    title: "Log Rot Repair",
    summary: "Repair damaged and deteriorating logs to help preserve the structure and appearance of your home.",
    description:
      "Moisture, sun, and Maine winters take a toll on exposed logs. When rot sets in, addressing it early helps protect both the look and the integrity of your home. I assess the damaged areas, repair deteriorating timber, and restore the logs so your home can be enjoyed for years to come.",
    bullets: [
      "Assessment of damaged logs",
      "Repair of deteriorating timber",
      "Log restoration",
      "Preservation of existing log homes",
    ],
    image: "/images/services/real-log-rot-repair.webp",
    imageAlt: "New replacement log sections fitted into an older log wall",
    icon: "hammer",
    order: 2,
    published: true,
  },
  {
    slug: "log-home-maintenance",
    title: "Log Home Maintenance",
    summary: "Routine inspections and maintenance to help protect log homes from deterioration and weather exposure.",
    description:
      "Regular care is the best way to keep a log home strong and beautiful. I look over the exterior, identify problem areas before they become costly repairs, and handle the preventive work that keeps weather and moisture from wearing your home down.",
    bullets: [
      "Exterior condition assessment",
      "Preventive maintenance",
      "Weather-related maintenance",
      "General log home care",
    ],
    image: "/images/services/real-maintenance.webp",
    imageAlt: "Log home exterior during repair and maintenance work",
    icon: "clipboard",
    order: 3,
    published: true,
  },
  {
    slug: "caulking-sealing",
    title: "Caulking & Sealing",
    summary: "Seal gaps and joints to help protect against moisture, drafts, and weather.",
    description:
      "Gaps between logs and around joints let in drafts and moisture. Proper caulking and sealing helps keep your home comfortable and protected. I seal gaps, maintain joints, and replace deteriorated caulking where appropriate.",
    bullets: [
      "Sealing gaps between logs",
      "Joint maintenance",
      "Draft and moisture protection",
      "Replacement of deteriorated caulking where appropriate",
    ],
    image: "/images/services/real-caulking.webp",
    imageAlt: "Crew member sealing log joints on a cabin from a ladder",
    icon: "droplets",
    order: 4,
    published: true,
  },
  {
    slug: "staining-finishing",
    title: "Staining & Finishing",
    summary: "Enhance the natural beauty of wood while helping protect it from the elements.",
    description:
      "A quality stain and finish brings out the warmth of natural wood and adds a layer of protection against sun and weather. I handle exterior staining and protective finishing to restore your home's appearance and help it hold up season after season.",
    bullets: ["Exterior wood staining", "Protective finishing", "Timber appearance restoration", "Weather protection"],
    image: "/images/services/real-staining.webp",
    imageAlt: "Freshly stained log chalet exterior",
    icon: "brush",
    order: 5,
    published: true,
  },
  {
    slug: "winter-snow-plowing",
    title: "Winter Snow Plowing",
    summary: "Seasonal snow removal for accessible driveways and properties.",
    description:
      "Maine winters can make getting in and out of your property a challenge. I offer seasonal snow plowing to help keep driveways clear and your property accessible through the winter months.",
    bullets: ["Seasonal snow removal", "Driveway clearing", "Winter property access"],
    image: "/images/services/real-snow-plowing.webp",
    imageAlt: "MJC Construction plow truck clearing a snowy road in Maine",
    icon: "snowflake",
    order: 6,
    published: true,
  },
];

export type FaqData = { question: string; answer: string; category: "general" | "services"; order: number; published: boolean };

export const DEFAULT_FAQS: FaqData[] = [
  {
    question: "What types of log home repairs do you provide?",
    answer:
      "I provide log rot repair, caulking and sealing, staining and finishing, and general log home maintenance. If you are not sure what your home needs, call or send a quote request and we can talk it through.",
    category: "general",
    order: 1,
    published: true,
  },
  {
    question: "Do you offer complete log home construction?",
    answer:
      "Yes. I have worked in log home construction since 1988 and handle all stages of log home building, from start to finish.",
    category: "general",
    order: 2,
    published: true,
  },
  {
    question: "Can you repair rotten or deteriorating logs?",
    answer:
      "Yes. I assess damaged logs and repair deteriorating timber to help preserve the structure and appearance of your home. The right approach depends on the extent of the damage, which we can discuss after an assessment.",
    category: "services",
    order: 3,
    published: true,
  },
  {
    question: "Do you offer staining and caulking?",
    answer:
      "Yes. Staining and finishing helps protect and restore the look of your wood, and caulking and sealing helps protect against drafts and moisture.",
    category: "services",
    order: 4,
    published: true,
  },
  {
    question: "Do you provide winter snow plowing?",
    answer: "Yes. Seasonal snow plowing is available to help keep driveways and properties accessible during the winter.",
    category: "services",
    order: 5,
    published: true,
  },
  {
    question: "How can I request a quote?",
    answer:
      "Call (207) 631-7411, email mjclogcabinrepair@aol.com, or fill out the quote request form on the Contact page. Every project is quoted individually based on its scope.",
    category: "general",
    order: 6,
    published: true,
  },
  {
    question: "What areas do you serve?",
    answer:
      "I serve customers in Maine. Get in touch with your property location and I will let you know whether your project is within my service area.",
    category: "general",
    order: 7,
    published: true,
  },
];

export type GalleryData = { title: string; alt: string; image: string; category: string; order: number; published: boolean; illustrative: boolean };

export const DEFAULT_GALLERY: GalleryData[] = [
  { title: "New log home build", alt: "Fresh log walls and roof framing on a new MJC log home", image: "/images/projects/new-build-framing.webp", category: "Construction", order: 1, published: true, illustrative: false },
  { title: "Log walls going up", alt: "Log walls being stacked on a new build", image: "/images/projects/new-build-walls.webp", category: "Construction", order: 2, published: true, illustrative: false },
  { title: "Finished new build", alt: "Completed log home built by MJC", image: "/images/projects/new-build-finished.webp", category: "Construction", order: 3, published: true, illustrative: false },
  { title: "Custom log home details", alt: "Log home exterior with tall windows and log gable", image: "/images/projects/log-home-chimney.webp", category: "Log Homes", order: 4, published: true, illustrative: false },
  { title: "Log lodge restoration", alt: "Large multi-storey log lodge with corner log repairs", image: "/images/projects/lodge-restoration.webp", category: "Restoration", order: 5, published: true, illustrative: false },
  { title: "Corner notch repair", alt: "Close-up of a repaired log corner notch", image: "/images/projects/corner-notch-repair.webp", category: "Restoration", order: 6, published: true, illustrative: false },
  { title: "Sill log replacement", alt: "New lower logs replacing rotted sill logs", image: "/images/projects/sill-log-replacement.webp", category: "Restoration", order: 7, published: true, illustrative: false },
  { title: "Sealing a cabin", alt: "Crew member sealing log joints on a cabin", image: "/images/projects/cabin-sealing.webp", category: "Maintenance", order: 8, published: true, illustrative: false },
  { title: "Chalet staining", alt: "Freshly stained A-frame log chalet", image: "/images/projects/a-frame-stain.webp", category: "Maintenance", order: 9, published: true, illustrative: false },
  { title: "Interior renovation", alt: "Log home interior renovation", image: "/images/projects/interior-renovation.webp", category: "Interiors", order: 10, published: true, illustrative: false },
];

/** Editable page content. Keys are rendered by the public pages. */
export const PAGE_DEFAULTS = {
  home: {
    seoTitle: "Log Cabin Repair & Log Home Construction in Maine",
    seoDescription:
      "MJC Log Cabin Repair builds, repairs, and maintains log homes in Maine with hands-on experience since 1988. Log rot repair, caulking, staining, and snow plowing. Request a quote.",
    heroEyebrow: "Log Cabin Construction • Repair • Maintenance",
    heroTitle: "Building, Repairing & Maintaining Log Homes",
    heroHighlight: "Since 1988",
    heroText:
      "A small company that treats every project like it's our own home. From construction to restoration, we bring your ideas to life with decades of hands-on experience and dedicated craftsmanship.",
    heroImage: "/images/hero/hero-desktop.webp",
    heroImageMobile: "/images/hero/hero-mobile.webp",
    servicesTitle: "Complete Log Home Services",
    servicesText:
      "From new construction to restoration and year-round maintenance, we help keep your log home beautiful, strong, and protected.",
    aboutTitle: "Experience, Craftsmanship & a Personal Approach",
    aboutText:
      "My journey in log home construction began in 1988. After working with the same company in Massachusetts until 2016, I moved to Maine and established my own business.\n\nToday, I bring decades of experience, personal attention, and a genuine passion for craftsmanship to every project. I treat every home as if it were my own, helping homeowners turn their ideas into reality.",
    aboutImage: "/images/about/maxime.webp",
    whyTitle: "Your Home. Our Craftsmanship.",
    galleryTitle: "Our Work",
    ctaTitle: "Ready to Bring Your Log Home Vision to Life?",
    ctaText:
      "Whether you need construction, restoration, maintenance, or seasonal property care, we're here to discuss your project.",
    ctaImage: "/images/backgrounds/cta-sunset.webp",
  },
  about: {
    seoTitle: "About Us | Log Home Experience Since 1988",
    seoDescription:
      "Meet Maxime Chausse of MJC Log Cabin Repair. Log home construction experience since 1988, now serving Maine with construction, repair, and maintenance.",
    heroTitle: "Built on Experience. Driven by Craftsmanship.",
    heroText: "An owner-operated log home business in Maine, built on more than three decades of hands-on work.",
    heroImage: "/images/banners/real-about-banner.webp",
    introTitle: "Hi, I'm Maxime Chausse",
    introText:
      "I started building log homes in 1988 and spent the next 28 years with the same log home company in Massachusetts. In 2016, I moved to Maine and started my own business.\n\nI'm a small company, and I like it that way. When you call, you talk to me. When the work gets done, I'm the one doing it. I treat every job like it's my own home, and I'll take your ideas and designs and make them a reality.",
    introImage: "/images/about/maxime-at-work.webp",
    philosophyTitle: "Every Home Treated Like My Own",
    philosophyText:
      "Good log home work comes down to patience, care, and doing things right the first time. Whether it's a new build, a rotted log, or a fresh coat of stain, I give every project the same attention I'd want for my own home.",
  },
  services: {
    seoTitle: "Log Home Services in Maine | Construction, Repair & Maintenance",
    seoDescription:
      "Log home construction, log rot repair, maintenance, caulking and sealing, staining and finishing, and winter snow plowing in Maine. Request a personalized quote.",
    heroTitle: "Log Home Services",
    heroText: "Construction, restoration, and year-round care for log homes across Maine.",
    heroImage: "/images/banners/real-services-banner.webp",
  },
  testimonials: {
    seoTitle: "Testimonials | What Our Clients Say",
    seoDescription: "Read feedback from MJC Log Cabin Repair customers in Maine.",
    heroTitle: "What Our Clients Say",
    heroText: "Honest feedback from the homeowners I've had the privilege of working with.",
    heroImage: "/images/banners/testimonials-banner.webp",
    introText:
      "Every review shown here comes directly from a real customer. If I've worked on your home, I'd appreciate hearing about your experience.",
  },
  contact: {
    seoTitle: "Contact | Request a Log Home Quote in Maine",
    seoDescription:
      "Request a quote from MJC Log Cabin Repair. Call (207) 631-7411 or send your project details for log home construction, repair, maintenance, or snow plowing in Maine.",
    heroTitle: "Let's Discuss Your Log Home Project",
    heroText: "Call, email, or send your project details below. I'll get back to you to talk through the work and pricing.",
    heroImage: "/images/banners/contact-banner.webp",
  },
} as const;

export type PageKey = keyof typeof PAGE_DEFAULTS;
export const PAGE_KEYS = Object.keys(PAGE_DEFAULTS) as PageKey[];
export type PageContent<K extends PageKey> = { [P in keyof (typeof PAGE_DEFAULTS)[K]]: string };

export type SiteSettingsData = {
  businessName: string;
  tagline: string;
  phone: string;
  email: string;
  serviceArea: string;
  logoUrl: string;
  footerText: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  showMobileActionBar: boolean;
};

export const DEFAULT_SETTINGS: SiteSettingsData = {
  businessName: SITE.name,
  tagline: "Log home construction, repair & maintenance",
  phone: SITE.phone,
  email: SITE.email,
  serviceArea: SITE.serviceArea,
  logoUrl: "/images/branding/mjc-logo.webp",
  footerText:
    "An owner-operated log home business serving Maine. Construction, restoration, maintenance, and seasonal snow plowing, backed by experience since 1988.",
  facebookUrl: "",
  instagramUrl: "",
  youtubeUrl: "",
  showMobileActionBar: true,
};
