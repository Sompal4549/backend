/**
 * Home 2 (website "/home") starting content: authentic defaults matching
 * the live Moksha Voyage website design. Used by the seed script and when a section
 * has never been saved.
 */
import { SEO_STRATEGY, HOME_SCHEMA } from "../sitePages/seoStrategy";

export const HOME2_PAGE_KEY = "home2";

export const HOME2_SECTION_KEYS = [
  "hero",
  "serviceAreas",
  "services",
  "specialisedServices",
  "preBooking",
  "whyChoose",
  "familySupport",
  "testimonials",
  "blog",
  "faq"
] as const;
export type Home2SectionKey = (typeof HOME2_SECTION_KEYS)[number];

export const defaultHome2Sections = {
  hero: {
    isActive: true,
    eyebrow: "Compassionate Support",
    title: "Respectful & Dignified",
    titleAccent: "Funeral Services",
    description:
      "Providing compassionate funeral and cremation services with complete transparency and adherence to sacred traditions across Delhi NCR and surrounding regions.",
    backgroundImage: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221391/moksha-voyage/home/hero-bg.webp",
    backgroundImageAlt: "Sunrise over the Varanasi ghats with boats, diyas and flowers on the Ganga",
    callLabel: "Call for Immediate Assistance",
    callPhone: "+91 9220147229",
    callSubtext: "24×7 Support",
    requestLabel: "Request a Service",
    requestSubtext: "Get expert guidance",
    requestHref: "/contact-us",
    banners: [],
    stats: [
      {
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221456/moksha-voyage/home/hero/clock.png",
        title: "24×7 Assistance",
        text: "Always here\nfor your family"
      },
      {
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221457/moksha-voyage/home/hero/pin.png",
        title: "Across Select Cities",
        text: "Assistance in\nDelhi NCR & more"
      },
      {
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221458/moksha-voyage/home/hero/process.png",
        title: "Transparent Process",
        text: "Clear guidance\non services and costs"
      },
      {
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221461/moksha-voyage/home/hero/team.png",
        title: "Experienced Team",
        text: "Trained and\ncompassionate staff"
      },
      {
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221462/moksha-voyage/home/hero/lotus.png",
        title: "As per Hindu Traditions",
        text: "Respecting rituals\nand cultural practices"
      }
    ]
  },
  serviceAreas: {
    isActive: true,
    eyebrow: "Our Service Areas",
    title: "Serving Families Across",
    titleAccent: "Ghaziabad, Delhi NCR & UK",
    description:
      "Available across Ghaziabad, Noida, Greater Noida, Delhi NCR and London (UK) for immediate assistance and international repatriation.",
    image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221463/moksha-voyage/home/service-areas-v2/art.webp",
    imageAlt: "Map and landmark graphics representing service reach",
    ctaLabel: "Check Service Areas",
    ctaSubtext: "See Currently Available Locations",
    ctaHref: "/service-areas",
    points: [
      { icon: "fi-rr-clock-three", bold: "24 × 7", text: "Assistance" },
      { icon: "fi-rr-home", bold: "At Your Home,", text: "Hospital or Location" },
      { icon: "fi-rr-users-alt", bold: "Trained &", text: "Verified Team" },
      { icon: "fi-rr-hand-holding-heart", bold: "Complete Support", text: "with Care & Respect" }
    ]
  },
  services: {
    isActive: true,
    eyebrow: "Our Services",
    title: "Comprehensive Support for Every Ritual",
    description: "Every arrangement handled with care, dignity, and religious adherence.",
    rows: [
      {
        rowId: "transport",
        eyebrow: "Transportation",
        title: "Transportation & Repatriation",
        desc: "Prompt and dignified transport services.",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221464/moksha-voyage/home/services/panels/transport.webp",
        iconAlt: "Transport icon",
        cards: [
          {
            title: "Ambulance\nServices",
            href: "/services/transportation-and-repatriation",
            photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221465/moksha-voyage/home/services/cards/ambulance.webp",
            photoAlt: "Ambulance service"
          },
          {
            title: "Mortuary Van\nServices",
            href: "/services/hearse-van-shav-vahan",
            photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221467/moksha-voyage/home/services/cards/mortuary-van.webp",
            photoAlt: "Mortuary van"
          },
          {
            title: "Dead Body\nFreezer Box",
            href: "/services/freezer-box-on-rent",
            photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221468/moksha-voyage/home/services/cards/freezer-box.webp",
            photoAlt: "Freezer box"
          },
          {
            title: "Crematorium\nAssistance",
            href: "/services/cremation-antim-sanskar",
            photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221469/moksha-voyage/home/services/cards/crematorium.webp",
            photoAlt: "Crematorium"
          }
        ]
      },
      {
        rowId: "rituals",
        eyebrow: "Ceremonies",
        title: "Rituals & Ceremonies",
        desc: "Performed with devotion as per sacred Hindu traditions.",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221470/moksha-voyage/home/services/panels/rituals.webp",
        iconAlt: "Rituals icon",
        cards: [
          {
            title: "Pandit & Priest\nServices",
            href: "/services/pandit-purohit-support",
            photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221471/moksha-voyage/home/services/cards/pandit.webp",
            photoAlt: "Pandit"
          },
          {
            title: "Antim Sanskar\nSamagri Kit",
            href: "/services/antim-sanskar-samagri",
            photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221473/moksha-voyage/home/services/cards/samagri.webp",
            photoAlt: "Samagri kit"
          },
          {
            title: "Asthi Visarjan\nServices",
            href: "/services/asthi-visarjan",
            photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221474/moksha-voyage/home/services/cards/asthi-visarjan.webp",
            photoAlt: "Asthi Visarjan"
          },
          {
            title: "Floral Decoration\n& Venue",
            href: "/services/floral-decoration-venue",
            photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221475/moksha-voyage/home/services/cards/floral.webp",
            photoAlt: "Floral decoration"
          }
        ]
      },
      {
        rowId: "additional",
        eyebrow: "Assistance",
        title: "Additional Support",
        desc: "Care beyond the cremation.",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221476/moksha-voyage/home/services/panels/additional.webp",
        iconAlt: "Additional support icon",
        cards: [
          {
            title: "Documentation &\nDeath Certificate",
            href: "/services/documentation-legal-assistance",
            photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221477/moksha-voyage/home/services/cards/documentation.webp",
            photoAlt: "Documentation"
          },
          {
            title: "Travel & Stay\nArrangements",
            href: "/services/travel-and-accommodation",
            photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221478/moksha-voyage/home/services/cards/travel-stay.webp",
            photoAlt: "Travel & stay"
          },
          {
            title: "Live Streaming &\nMemorial Service",
            href: "/services/live-streaming-memorial",
            photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221479/moksha-voyage/home/services/cards/live-streaming.webp",
            photoAlt: "Live streaming"
          }
        ]
      }
    ]
  },
  specialisedServices: {
    isActive: true,
    eyebrow: "Specialised Services",
    title: "Specialised Repatriation & Memorial Support",
    description: "Compassionate, end-to-end guidance when distance separates you from loved ones.",
    cards: [
      {
        slug: "body-repatriation",
        title: "Body Repatriation\nfrom London to India",
        tagline: "UK to India",
        text: "Dignified and reliable repatriation of the deceased from London (UK) to India with complete guidance and coordination.",
        href: "/international#body-repatriation",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221480/moksha-voyage/home/specialised/v2/photos/london.webp",
        photoAlt: "London to India repatriation",
        badge: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221482/moksha-voyage/home/specialised/v2/icons/plane.webp",
        badgeAlt: "Plane badge",
        features: [
          {
            title: "Complete Documentation",
            text: "Support with all required documents and formalities.",
            icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221483/moksha-voyage/home/specialised/v2/icons/doc-1.webp"
          },
          {
            title: "Airport & Airline Coordination",
            text: "End-to-end coordination for smooth and respectful transportation.",
            icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221484/moksha-voyage/home/specialised/v2/icons/airport.webp"
          },
          {
            title: "Support on Arrival in India",
            text: "Assistance with local arrangements and handover to family.",
            icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221485/moksha-voyage/home/specialised/v2/icons/lotus-1.webp"
          }
        ]
      },
      {
        slug: "ashes-repatriation",
        title: "Ashes Repatriation\nfrom London to India",
        tagline: "Sacred Return",
        text: "Safe and respectful transportation of ashes from London (UK) to India with complete guidance and support.",
        href: "/international#ashes-repatriation",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221486/moksha-voyage/home/specialised/v2/photos/ashes.webp",
        photoAlt: "Ashes urn at airport",
        badge: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221487/moksha-voyage/home/specialised/v2/icons/urn.webp",
        badgeAlt: "Urn badge",
        features: [
          {
            title: "Guidance on Legal Requirements",
            text: "Assistance with permissions and necessary documentation.",
            icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221488/moksha-voyage/home/specialised/v2/icons/doc-2.webp"
          },
          {
            title: "Secure & Respectful Handling",
            text: "Careful packaging and dignified transit of sacred ashes.",
            icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221489/moksha-voyage/home/specialised/v2/icons/truck.webp"
          },
          {
            title: "Ritual Support in India",
            text: "Assistance with holy immersion rituals at sacred rivers.",
            icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221490/moksha-voyage/home/specialised/v2/icons/lotus-2.webp"
          }
        ]
      },
      {
        slug: "live-streaming",
        title: "Live Streaming &\nVirtual Memorial",
        tagline: "Bridging Distance",
        text: "High-definition, private live streaming allowing family and friends worldwide to join sacred rituals remotely.",
        href: "/services/live-streaming-memorial",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221491/moksha-voyage/home/specialised/v2/photos/live.webp",
        photoAlt: "Live streaming ritual ceremony",
        badge: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221492/moksha-voyage/home/specialised/v2/icons/camera.webp",
        badgeAlt: "Camera badge",
        features: [
          {
            title: "Sacred Ritual Streaming",
            text: "Discreet broadcast of cremation and prayer ceremonies.",
            icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221493/moksha-voyage/home/specialised/v2/icons/ritual.webp"
          },
          {
            title: "Secure Private Link",
            text: "Password-protected streaming link shared only with relatives.",
            icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221495/moksha-voyage/home/specialised/v2/icons/stream.webp"
          },
          {
            title: "Global Family Access",
            text: "Easy one-click viewing from any phone, tablet or laptop.",
            icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221496/moksha-voyage/home/specialised/v2/icons/family.webp"
          }
        ]
      }
    ]
  },
  preBooking: {
    isActive: true,
    eyebrow: "Pre-Booking Service",
    titleLine1: "Plan Ahead",
    titleLine2: "with Peace of Mind",
    subheading: "Your Wishes. Your Choices. Planned with Dignity.",
    description:
      "Apne liye antim sanskar ki planning pehle se karke apni ichchhaon ko record karwayein aur apne parivaar ko mushkil samay mein arrangements ki chinta se rahat dene ki taiyari karein.",
    ctaLabel: "Request Pre-Booking Consultation",
    ctaHref: "/pre-booking",
    steps: [
      {
        slug: "record-wishes",
        title: "Record Your\nFinal Wishes",
        text: "Get guidance in advance on your religious traditions, preferred rituals and arrangements.",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221498/moksha-voyage/home/pre-booking/v2/icon-1.webp",
        iconAlt: "Document with pen icon",
        blue: false
      },
      {
        slug: "plan-arrangements",
        title: "Plan the\nArrangements in Advance",
        text: "Plan the essential services, family preferences and coordination ahead of time.",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221499/moksha-voyage/home/pre-booking/v2/icon-2.webp",
        iconAlt: "Calendar with clock icon",
        blue: true
      },
      {
        slug: "support-family",
        title: "Support Your\nFamily",
        text: "Let your family know your wishes, so arrangements are easy to make when the time comes.",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221501/moksha-voyage/home/pre-booking/v2/icon-3.webp",
        iconAlt: "Family with heart icon",
        blue: false
      },
      {
        slug: "ensure-dignity",
        title: "Ensure Dignity\nand Peace",
        text: "With advance planning, your last rites are carried out with dignity and peace, as per your traditions.",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221502/moksha-voyage/home/pre-booking/v2/icon-4.webp",
        iconAlt: "Lotus with flame icon",
        blue: true
      }
    ]
  },
  whyChoose: {
    isActive: true,
    whyEyebrow: "Why Choose Moksha Voyage",
    whyTitleLine1: "Care, Coordination and",
    whyTitleLine2: "Transparency",
    whyText:
      "Clear information, thoughtful coordination and respectful support, so your family can focus on what truly matters.",
    howEyebrow: "How It Works",
    howTitle: "A Clear, Simple",
    howTitleAccent: "Process",
    howText:
      "From your first enquiry to the completion of arrangements, we guide you at every step.",
    reasons: [
      {
        title: "Clear Quotations",
        text: "Know exactly what's included with complete transparency and no hidden charges.",
        href: "/contact-us",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221503/moksha-voyage/home/why-process/icon-t1.webp",
        iconAlt: "Quotation document with rupee symbol",
        tone: "gold"
      },
      {
        title: "Coordinated Arrangements",
        text: "We manage all requested services with clearly defined responsibilities.",
        href: "/contact-us",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221504/moksha-voyage/home/why-process/icon-t2.webp",
        iconAlt: "Team with a gear icon",
        tone: "blue"
      },
      {
        title: "Respectful Ritual Support",
        text: "Arrangements as per your family's customs, traditions and preferences.",
        href: "/contact-us",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221505/moksha-voyage/home/why-process/icon-t3.webp",
        iconAlt: "Lotus with a flame icon",
        tone: "gold"
      },
      {
        title: "A Clear Point of Contact",
        text: "A dedicated contact person keeps you informed at every step.",
        href: "/contact-us",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221506/moksha-voyage/home/why-process/icon-t4.webp",
        iconAlt: "Support person with a headset icon",
        tone: "blue"
      }
    ],
    steps: [
      {
        title: "Request Assistance",
        text: "Call us or submit a short enquiry. Our team will understand your requirements.",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221507/moksha-voyage/home/why-process/icon-b1.webp",
        iconAlt: "Phone icon"
      },
      {
        title: "Confirm Service & Quote",
        text: "We check availability, share the details and provide a clear quotation as per your requirements.",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221508/moksha-voyage/home/why-process/icon-b2.webp",
        iconAlt: "Document with a check mark icon"
      },
      {
        title: "Coordinate Arrangements",
        text: "We arrange all approved services with our trusted team and keep you updated throughout.",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221509/moksha-voyage/home/why-process/icon-b3.webp",
        iconAlt: "Team with a gear icon"
      },
      {
        title: "Service & Follow-up",
        text: "We complete the service with care and provide further support as needed, even after the ceremony.",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221510/moksha-voyage/home/why-process/icon-b4.webp",
        iconAlt: "Lotus icon"
      }
    ]
  },
  familySupport: {
    isActive: true,
    eyebrow: "Here for Your Family",
    title: "Additional",
    titleAccent: "Family Support",
    text: "Practical guidance for the steps beyond the rituals, so you can focus on your family.",
    cards: [
      {
        title: "Documentation Guidance",
        text: "Support with all required documents so you can complete formalities without stress.",
        points: ["Document checklist", "Govt. formalities support", "Local & international cases"],
        href: "/services#documentation",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221511/moksha-voyage/home/family-support/v2/icon-1.webp",
        iconAlt: "Document icon",
        tone: "cream"
      },
      {
        title: "Travel & Accommodation",
        text: "Assistance with travel, stay and on-ground arrangements for family members.",
        points: ["Flight, train & road support", "Hotel accommodation", "Local transport arrangements"],
        href: "/services#travel-stay",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221512/moksha-voyage/home/family-support/v2/icon-2.webp",
        iconAlt: "Aeroplane icon",
        tone: "blue"
      },
      {
        title: "Ritual Information & Guidance",
        text: "Clear guidance on customs, rituals and local arrangements as per tradition and region.",
        points: ["Step-by-step guidance", "Regional customs", "Coordination with priests"],
        href: "/services",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221513/moksha-voyage/home/family-support/v2/icon-3.webp",
        iconAlt: "Lotus with a flame icon",
        tone: "cream"
      },
      {
        title: "Compassionate Family Guidance",
        text: "A dedicated point of contact to help you at every step with care and empathy.",
        points: ["Single point of coordination", "Personalized assistance", "Support before, during and after services"],
        href: "/contact-us",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221514/moksha-voyage/home/family-support/v2/icon-4.webp",
        iconAlt: "Family with heart icon",
        tone: "blue"
      },
      {
        title: "International Family Support",
        text: "Body repatriation, ashes repatriation and complete support for families abroad.",
        points: ["Body repatriation assistance", "Ashes repatriation services", "Support across borders"],
        href: "/international",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221515/moksha-voyage/home/family-support/v2/icon-5.webp",
        iconAlt: "Globe icon",
        tone: "cream"
      },
      {
        title: "Pre-Planning Assistance",
        text: "Plan final wishes in advance to ensure a smooth and peaceful experience for you and your family.",
        points: ["Guidance on available options", "Documentation support", "Peace of mind for loved ones"],
        href: "/pre-booking",
        icon: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221516/moksha-voyage/home/family-support/v2/icon-6.webp",
        iconAlt: "Calendar with clock icon",
        tone: "blue"
      }
    ]
  },
  testimonials: {
    isActive: true,
    eyebrow: "Testimonials",
    title: "Families’",
    titleAccent: "Stories",
    text: "Real experiences from families who trusted Moksha Voyage during their most important journey.",
    items: [
      {
        name: "Meera Iyer",
        city: "Varanasi",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221517/moksha-voyage/home/testimonials/v2/photo-1.webp",
        text: "In our most difficult time, Moksha Voyage supported us with great care and compassion. Everything was handled with dignity and respect. We are truly grateful for their guidance and support."
      },
      {
        name: "Amit Khanna",
        city: "Delhi",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221518/moksha-voyage/home/testimonials/v2/photo-2.webp",
        text: "The entire team was professional, empathetic and extremely well coordinated. They managed every detail with care, giving our family much-needed peace of mind."
      },
      {
        name: "Priya Sharma",
        city: "Noida",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221520/moksha-voyage/home/testimonials/v2/photo-3.webp",
        text: "We received clear guidance and a thoughtful plan for all the arrangements. The team was organised, respectful and always available for our questions."
      },
      {
        name: "R. Menon",
        city: "London (UK)",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221521/moksha-voyage/home/testimonials/v2/photo-4.webp",
        text: "Moksha Voyage handled the international travel arrangements for the mortal remains with great sensitivity and efficiency. Their support gave us immense relief during a very hard time."
      },
      {
        name: "Anjali Verma",
        city: "Gurugram",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221522/moksha-voyage/home/testimonials/v2/photo-5.webp",
        text: "The team was very humble, supportive and always accessible. They took care of every detail, from cremation arrangements to post-ritual coordination. We highly recommend their services."
      }
    ]
  },
  blog: {
    isActive: true,
    eyebrow: "Our Blog",
    title: "Articles &",
    accent: "Guides",
    text: "Helpful guides and resources to support you and your family.",
    buttonLabel: "View All Blogs",
    buttonHref: "/resources",
    items: [
      {
        tag: "Rituals & Traditions",
        tone: "peach",
        title: "Understanding\nAntim Sanskar Rituals",
        text: "A simple guide to the key rituals, their meaning and the sequence followed during the final journey.",
        href: "/resources",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221523/moksha-voyage/home/blog/photo-1.webp",
        alt: "Lit brass diyas among white and orange flowers"
      },
      {
        tag: "Planning Ahead",
        tone: "blue",
        title: "Documents Required\nfor Final Arrangements",
        text: "Know the essential documents needed for cremation, transportation and related services.",
        href: "/resources",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221524/moksha-voyage/home/blog/photo-2.webp",
        alt: "A documents folder and a pen on a desk"
      },
      {
        tag: "Post-Cremation Rituals",
        tone: "peach",
        title: "Asthi Visarjan –\nSignificance and Process",
        text: "Learn the importance of Asthi Visarjan, when it is performed and the common procedures followed at sacred rivers.",
        href: "/resources",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221525/moksha-voyage/home/blog/photo-3.webp",
        alt: "A bowl of flowers floating on the river"
      },
      {
        tag: "Grief & Family Support",
        tone: "blue",
        title: "How to Support\nYour Family Emotionally",
        text: "Practical ways to care for your loved ones and manage emotions during a difficult time.",
        href: "/resources",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221526/moksha-voyage/home/blog/photo-4.webp",
        alt: "A woman praying by the river at sunset"
      },
      {
        tag: "International Services",
        tone: "peach",
        title: "Body Repatriation\nfrom Abroad to India",
        text: "A complete guide to the process, required documents and support available for bringing your loved ones home.",
        href: "/international",
        photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221527/moksha-voyage/home/blog/photo-5.webp",
        alt: "An aeroplane flying over suitcases at sunset"
      }
    ]
  },
  faq: {
    isActive: true,
    eyebrow: "Frequently Asked Questions",
    heading: "Here to Answer",
    headingAccent: "Your Questions",
    description:
      "Find quick answers to common questions regarding funeral arrangements, repatriation, and ritual support.",
    items: [
      {
        question: "What services does Moksha Voyage provide?",
        answer:
          "We arrange ambulance, body transport, freezer box, crematorium, pandit, samagri, asthi visarjan, documents and travel support."
      },
      {
        question: "Is Moksha Voyage available 24 hours a day?",
        answer:
          "Our helpline is available 24 × 7. Response and arrival time depend on your location and the type of service required."
      },
      {
        question: "Which cities and countries does Moksha Voyage serve?",
        answer:
          "We serve Delhi NCR and support families in the UK and abroad. Availability varies by location, so please contact our team."
      },
      {
        question: "How can I request funeral or cremation assistance?",
        answer:
          "Call us or submit a request on our website. Our team will understand your needs, confirm availability and guide you."
      },
      {
        question: "Does Moksha Voyage arrange Hindu cremation and last rites?",
        answer:
          "Yes. We arrange cremation and last rites as per Hindu traditions, with pandit, samagri, vastra and asthi visarjan."
      },
      {
        question: "Can you help transport mortal remains from the UK to India?",
        answer:
          "Yes. We coordinate documents, airline and airport formalities, and support you on arrival in India."
      },
      {
        question: "Does Moksha Voyage offer a complete 13-day funeral support?",
        answer:
          "We coordinate rituals and arrangements as per your family's customs, including post-cremation rites. Talk to our team."
      },
      {
        question: "What documents are required for cremation and related services?",
        answer:
          "Documents depend on the service, hospital and local authority. Our team will guide you on what you need."
      },
      {
        question: "How much do Moksha Voyage services cost?",
        answer:
          "Share your requirements and we will check availability and give a clear quotation with inclusions and charges."
      },
      {
        question: "Can families arrange services in advance (pre-planning)?",
        answer:
          "Yes. Our Pre-Booking service lets families record their wishes and plan ahead, so they are free of worry later."
      },
      {
        question: "Do you provide support in unclaimed or unidentified cases?",
        answer:
          "Please contact our team directly. We will guide you on the support available and the formalities involved."
      },
      {
        question: "How can I contact Moksha Voyage for immediate assistance?",
        answer:
          "Call us on +91 9220147229 (available 24 × 7) or submit a service request on our website, and our team will get back to you."
      }
    ]
  }
};

/**
 * The Home page's SEO before the keyword strategy (modules/sitePages/seoStrategy.ts). seoStrategy.upgrade.ts moves a
 * saved Home page to the strategy only where it still holds one of these values (or is empty).
 */
export const legacyHome2Seo = {
  metaTitle: "Moksha Voyage | Compassionate Funeral & Cremation Services",
  metaDescription:
    "Providing compassionate, transparent funeral, cremation, and international repatriation services with complete adherence to sacred Hindu traditions across Delhi NCR & London.",
  metaKeywords:
    "funeral services, cremation services delhi ncr, antim sanskar, asthi visarjan, body repatriation uk to india, mortuary van, pandit for last rites, moksha voyage",
  canonicalUrl: "https://mokshavoyage.in/",
  canonicalTag: '<link rel="canonical" href="https://mokshavoyage.in/" />',
  openGraphTags: `<meta property="og:title" content="Moksha Voyage | Compassionate Funeral & Cremation Services" />
<meta property="og:description" content="Providing compassionate, transparent funeral, cremation, and international repatriation services with complete adherence to sacred Hindu traditions across Delhi NCR & London." />
<meta property="og:url" content="https://mokshavoyage.in/" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Moksha Voyage" />
<meta property="og:image" content="https://res.cloudinary.com/dsqgioprw/image/upload/v1794221391/moksha-voyage/home/hero-bg.webp" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Moksha Voyage | Compassionate Funeral & Cremation Services" />
<meta name="twitter:description" content="Providing compassionate, transparent funeral, cremation, and international repatriation services with complete adherence to sacred Hindu traditions across Delhi NCR & London." />
<meta name="twitter:image" content="https://res.cloudinary.com/dsqgioprw/image/upload/v1794221391/moksha-voyage/home/hero-bg.webp" />`,
  ogTitle: "Moksha Voyage | Dignified Funeral & Repatriation Support",
  ogDescription:
    "24x7 compassionate funeral arrangements, Vedic pandit rituals, and international repatriation between the UK and India.",
  ogImage: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794221391/moksha-voyage/home/hero-bg.webp",
  h1Tag: "Respectful & Dignified Funeral Services",
  breadcrumbName: "Home",
  robotsIndex: true,
  robotsFollow: true,
  schemaMarkup: JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: "Moksha Voyage",
      description:
        "Providing compassionate, transparent funeral, cremation, and international repatriation services with complete adherence to sacred Hindu traditions across Delhi NCR & London.",
      url: "https://mokshavoyage.in/",
      image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794222057/moksha-voyage/branding/moksha-voyage-horizontal-logo.png",
      telephone: "+91 9220147229",
      email: "info@mokshavoyage.in",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Plot No. 12/29, Site II Industrial Area, Mohan Nagar",
        addressLocality: "Ghaziabad",
        postalCode: "201007",
        addressRegion: "Uttar Pradesh",
        addressCountry: "IN"
      },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "00:00",
        closes: "23:59"
      },
      sameAs: [
        "https://facebook.com",
        "https://instagram.com",
        "https://linkedin.com",
        "https://youtube.com"
      ]
    },
    null,
    2
  )
};

/** The Home page's starting SEO: the old values with the keyword strategy's title, description, keywords, H1, share card and schema */
const strategyHome = SEO_STRATEGY.home;
const HOME_OG_IMAGE = legacyHome2Seo.ogImage;
export const defaultHome2Seo = {
  ...legacyHome2Seo,
  metaTitle: strategyHome.metaTitle,
  metaDescription: strategyHome.metaDescription,
  metaKeywords: strategyHome.metaKeywords,
  h1Tag: strategyHome.h1Tag,
  ogTitle: "Moksha Voyage | Hindu Funeral & Antim Sanskar in Ghaziabad",
  ogDescription: "24x7 antim sanskar, cremation, pandit, freezer box and UK to India repatriation across Ghaziabad and Delhi NCR.",
  openGraphTags: `<meta property="og:title" content="${strategyHome.metaTitle}" />
<meta property="og:description" content="${strategyHome.metaDescription}" />
<meta property="og:url" content="https://mokshavoyage.in/" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Moksha Voyage" />
<meta property="og:image" content="${HOME_OG_IMAGE}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${strategyHome.metaTitle}" />
<meta name="twitter:description" content="${strategyHome.metaDescription}" />
<meta name="twitter:image" content="${HOME_OG_IMAGE}" />`,
  schemaMarkup: HOME_SCHEMA,
};
