export type SeoContent = {
  title: string;
  description: string;
};

export type HomeHeroContent = {
  line1: string;
  line2: string;
  subtext: string;
};

export type AboutBioContent = {
  heading: string;
  body: string;
};

export type ServicePackage = {
  id: string;
  title: string;
  description: string;
  price: string;
  ctaLabel: string;
  featured: boolean;
};

export type ServiceAddon = {
  id: string;
  name: string;
  detail: string;
  price: string;
};

export type ServicesIntroContent = {
  eyebrow: string;
  heading: string;
  subtext: string;
};

export type ServicesPackagesContent = {
  packages: ServicePackage[];
};

export type ServicesAddonsContent = {
  addons: ServiceAddon[];
};

export type ServicesCtaContent = {
  eyebrow: string;
  heading: string;
  subtext: string;
  buttonLabel: string;
};

export type NavChild = {
  id: string;
  label: string;
  href: string;
};

export type NavLink = {
  id: string;
  label: string;
  href: string;
  /** When true, dropdown children are auto-filled from portfolio categories in the DB */
  usePortfolioCategories?: boolean;
  children?: NavChild[];
};

export type HeaderContent = {
  logoLine1: string;
  logoLine2: string;
  navLinks: NavLink[];
};

export type SocialPlatform =
  | "instagram"
  | "facebook"
  | "twitter"
  | "youtube"
  | "linkedin"
  | "tiktok"
  | "custom";

export type SocialLink = {
  id: string;
  label: string;
  href: string;
  platform: SocialPlatform;
};

export type SocialLinksContent = {
  links: SocialLink[];
};

export type ContactInfoContent = {
  heading: string;
  subtext: string;
  studioLabel: string;
  studioAddress: string;
  contactLabel: string;
  email: string;
  phone: string;
};

export type ContactFormContent = {
  nameLabel: string;
  emailLabel: string;
  subjectLabel: string;
  messageLabel: string;
  submitLabel: string;
  successMessage: string;
};

export type PortfoliosIntroContent = {
  eyebrow: string;
  title: string;
};

export type PortfoliosSettingsContent = {
  allFilterLabel: string;
  emptyGridMessage: string;
  emptyCategoryMessage: string;
};

export type BackgroundImage = {
  id: string;
  url: string;
};

export type HomeBackgroundContent = {
  images: BackgroundImage[];
};

export type AboutMediaContent = {
  portraitUrl: string;
  accentColor: string;
};

export type MotionGridItem = {
  id: string;
  url: string;
  type: "image" | "video";
};

export type MotionGridContent = {
  items: MotionGridItem[];
};

export type FooterContent = {
  copyright: string;
  tagline: string;
};

export type MotionIntroContent = {
  eyebrow: string;
  title: string;
  subtext: string;
  featuredVideoUrl: string;
};

export type SiteSettingsContent = {
  accentColor: string;
  logoType: "text" | "image";
  logoUrl: string;
  logoLine1: string;
  logoLine2: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
};

export const DEFAULT_CONTENT = {
  site: {
    header: {
      logoLine1: "SAGAR",
      logoLine2: "AHUJA",
      navLinks: [
        {
          id: "portfolios",
          label: "PORTFOLIOS",
          href: "/portfolios",
          usePortfolioCategories: true,
          children: [],
        },
        { id: "motion", label: "MOTION", href: "/motion" },
        { id: "about", label: "ABOUT", href: "/about" },
        { id: "services", label: "SERVICES", href: "/services" },
        { id: "contact", label: "CONTACT", href: "/contact" },
      ],
    } satisfies HeaderContent,
    social: {
      links: [
        {
          id: "instagram",
          label: "Instagram",
          href: "https://instagram.com",
          platform: "instagram",
        },
        {
          id: "facebook",
          label: "Facebook",
          href: "https://facebook.com",
          platform: "facebook",
        },
        {
          id: "twitter",
          label: "X (Twitter)",
          href: "https://x.com",
          platform: "twitter",
        },
        {
          id: "youtube",
          label: "YouTube",
          href: "https://youtube.com",
          platform: "youtube",
        },
      ],
    } satisfies SocialLinksContent,
    footer: {
      copyright: "© Dune Creative. All rights reserved.",
      tagline: "Photography & Videography",
    } satisfies FooterContent,
    settings: {
      accentColor: "#d4af37",
      logoType: "text",
      logoUrl: "",
      logoLine1: "SAGAR",
      logoLine2: "AHUJA",
      defaultSeoTitle: "Dune Creative",
      defaultSeoDescription: "Photography & Videography portfolio.",
    } satisfies SiteSettingsContent,
  },
  home: {
    hero: {
      line1: "SAGAR",
      line2: "AHUJA",
      subtext: "",
    } satisfies HomeHeroContent,
    background: {
      images: [
        { id: "bg-1", url: "/assets/portrait_fashion.png" },
        { id: "bg-2", url: "/assets/commercial_branding.png" },
        { id: "bg-3", url: "/assets/hero_cinematic.png" },
        { id: "bg-4", url: "/assets/landscape_adventure.png" },
      ],
    } satisfies HomeBackgroundContent,
    seo: {
      title: "Dune Creative | Photography & Videography",
      description:
        "Award-winning photography and cinematic videography by Sagar Ahuja — beauty, fashion, and commercial visual storytelling.",
    } satisfies SeoContent,
  },
  about: {
    bio: {
      heading: "PHOTOGRAPHER,\nDIRECTOR,\nAND EDUCATOR",
      body: `Specializing in beauty and fashion photography, Sagar is an award winning photographer / director and world renowned photographic educator. Based in New York she has traveled the world shooting for iconic beauty brands and high end editorial publications.

Sagar is known for her signature clean, bold, and graphic style. Driven by her passion to be a visual problem solver and her love for creative collaboration, she utilizes her best-in-class crew and production resources to push boundaries and lift her commissioned and personal work.

In 2020, Sagar became the first woman to win the Rangefinder Icon of the Year Award.`,
    } satisfies AboutBioContent,
    media: {
      portraitUrl: "/assets/portrait_fashion.png",
      accentColor: "#E52D3D",
    } satisfies AboutMediaContent,
    seo: {
      title: "About | Dune Creative",
      description:
        "Learn about Sagar Ahuja — award-winning photographer, director, and educator specializing in beauty and fashion.",
    } satisfies SeoContent,
  },
  services: {
    intro: {
      eyebrow: "What We Offer",
      heading: "Services & Packages",
      subtext:
        "Every engagement is tailored to your vision. Choose a starting point below or reach out for a fully bespoke production quote.",
    } satisfies ServicesIntroContent,
    packages: {
      packages: [
        {
          id: "essential",
          title: "Essential — Perfect for emerging brands",
          description:
            "1 day full studio shoot. Up to 30 final edited images. Colour grading, retouching, and commercial usage licence.",
          price: "₹45,000 / day",
          ctaLabel: "Get Started",
          featured: false,
        },
        {
          id: "signature",
          title: "Signature — Our most popular package",
          description:
            "Up to 3 days on location or studio. 60–80 edited images, art direction, 60-sec video reel, unlimited revisions.",
          price: "₹1,10,000 / project",
          ctaLabel: "Book Now",
          featured: true,
        },
        {
          id: "campaign",
          title: "Campaign — End-to-end brand production",
          description:
            "Multi-day campaign production with unlimited deliverables, full production management, and worldwide travel.",
          price: "Custom quote",
          ctaLabel: "Get a Quote",
          featured: false,
        },
      ],
    } satisfies ServicesPackagesContent,
    addons: {
      addons: [
        { id: "retouch", name: "Extra Retouching", detail: "Per image beyond included count", price: "₹800 / image" },
        { id: "rush", name: "Rush Delivery", detail: "48-hour turnaround", price: "₹15,000" },
        { id: "bts", name: "BTS Video", detail: "Behind-the-scenes documentary cut", price: "₹25,000" },
        { id: "social", name: "Social Media Kit", detail: "10 × formatted stories + captions", price: "₹12,000" },
        { id: "drone", name: "Drone / Aerial", detail: "Half-day aerial coverage", price: "₹18,000" },
      ],
    } satisfies ServicesAddonsContent,
    cta: {
      eyebrow: "Not sure which fits?",
      heading: "Let's Talk",
      subtext:
        "Every project is unique. Reach out with your brief and we'll put together a custom proposal within 24 hours.",
      buttonLabel: "Start a Conversation",
    } satisfies ServicesCtaContent,
    seo: {
      title: "Services | Dune Creative",
      description:
        "Explore Dune Creative's photography and videography service packages — from luxury brand campaigns to editorial and commercial projects.",
    } satisfies SeoContent,
  },
  contact: {
    info: {
      heading: "GET IN\nTOUCH",
      subtext:
        "Whether you have a project in mind, a collaboration proposal, or just want to say hello, we'd love to hear from you.",
      studioLabel: "Studio",
      studioAddress: "123 Dune Creative\nDelhi, India 122201",
      contactLabel: "Contact",
      email: "hello@dunecreative.in",
      phone: "+91 9999999999",
    } satisfies ContactInfoContent,
    form: {
      nameLabel: "Your Name",
      emailLabel: "Your Email",
      subjectLabel: "Subject",
      messageLabel: "Message",
      submitLabel: "Send Message",
      successMessage: "Thank you for reaching out! We'll get back to you soon.",
    } satisfies ContactFormContent,
    seo: {
      title: "Contact | Dune Creative",
      description: "Get in touch with Dune Creative for photography and videography inquiries.",
    } satisfies SeoContent,
  },
  portfolios: {
    intro: {
      eyebrow: "Our Showcase",
      title: "CRAFTING VISUAL LEGACIES",
    } satisfies PortfoliosIntroContent,
    settings: {
      allFilterLabel: "All",
      emptyGridMessage:
        "No public portfolio items yet. Upload and mark items as public in the admin dashboard.",
      emptyCategoryMessage: "No public portfolio items in this category yet.",
    } satisfies PortfoliosSettingsContent,
    seo: {
      title: "Portfolios | Dune Creative",
      description:
        "Explore our curated portfolios featuring cinematic videography and high-end photography.",
    } satisfies SeoContent,
  },
  motion: {
    intro: {
      eyebrow: "Motion Work",
      title: "CINEMATIC STORIES",
      subtext: "Selected film and motion projects.",
      featuredVideoUrl: "",
    } satisfies MotionIntroContent,
    grid: {
      items: [
        { id: "m-1", url: "/assets/commercial_branding.png", type: "image" },
        { id: "m-2", url: "/assets/landscape_adventure.png", type: "image" },
        { id: "m-3", url: "/assets/hero_cinematic.png", type: "image" },
        { id: "m-4", url: "/assets/portrait_fashion.png", type: "image" },
      ],
    } satisfies MotionGridContent,
    seo: {
      title: "Motion | Dune Creative",
      description: "Cinematic videography and motion work by Dune Creative.",
    } satisfies SeoContent,
  },
} as const;

export type PageKey = keyof typeof DEFAULT_CONTENT;

export const SEO_PAGE_KEYS: PageKey[] = [
  "home",
  "about",
  "services",
  "contact",
  "portfolios",
  "motion",
];

export function newId(prefix = "item"): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
