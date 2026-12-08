import { SERVICES_FAQ_SEWA } from "../seoStrategy";
import { image, link, page, req, section, text } from "../sitePages.fields";

/** Website "/services" (components/services/*) */
export const servicesPage = page({
  key: "services",
  title: "Our Services",
  path: "/services",
  seo: {
    metaTitle: "Our Services | Moksha Voyage",
    metaDescription:
      "Transportation, antim sanskar, rituals, international repatriation, documentation, travel and family support — thoughtful, dignified arrangements for every family.",
    h1Tag: "Our Services",
    breadcrumbName: "Our Services",
  },
  sections: {
    hero: section({
      name: "Hero",
      fields: {
        eyebrow: text(80),
        // laptop: one line per row; phones show it as one line
        title: text(150),
        titleAccent: text(80),
        description: text(400),
        primaryLabel: text(60),
        primaryHref: link(),
        secondaryLabel: text(60),
        secondaryHref: link(),
        image: image(),
        imageAlt: text(300),
      },
      // the five features sit at fixed places in the navy bar of the design
      items: {
        label: "Features in the Navy Bar",
        addLabel: "Add Feature",
        fixed: true,
        fields: { iconImage: image(), iconImageAlt: text(200), title: req(80), text: text(120) },
      },
      defaults: {
        eyebrow: "Our Services",
        title: "Complete Funeral, Cremation &\nLast Rites",
        titleAccent: "Services",
        description:
          "From immediate arrangements and cremation support to\nrituals and post-funeral ceremonies, we provide\ncomprehensive care with dignity, respect and personal attention.",
        primaryLabel: "Explore Our Services",
        primaryHref: "#essential-services",
        secondaryLabel: "Request Assistance",
        secondaryHref: "/contact-us",
        image: "/images/services/hero-v2/bg.webp",
        imageAlt: "Brass urn, diya and flowers on the ghats of the Ganga at sunrise",
        items: [
          { iconImage: "/images/services/hero-v2/arrangements.webp", iconImageAlt: "Complete Arrangements icon", title: "Complete\nArrangements", text: "From transportation\nto final ceremonies" },
          { iconImage: "/images/services/hero-v2/religious.webp", iconImageAlt: "Traditional & Religious Support icon", title: "Traditional &\nReligious Support", text: "As per your family's\ncustoms and rituals" },
          { iconImage: "/images/services/hero-v2/coordination.webp", iconImageAlt: "Personalized Coordination icon", title: "Personalized\nCoordination", text: "End-to-end support\nwith a dedicated team" },
          { iconImage: "/images/services/hero-v2/documentation.webp", iconImageAlt: "Documentation Assistance icon", title: "Documentation\nAssistance", text: "Guidance for certificates\nand required permissions" },
          { iconImage: "/images/services/hero-v2/family.webp", iconImageAlt: "Compassionate Family Care icon", title: "Compassionate\nFamily Care", text: "With dignity, respect\nand sensitivity" },
        ],
      },
    }),
    // The three card sections below keep a slot per card (3 x 2 grid on laptop): cards can be edited, not added.
    // Card text: one line per row, as printed on laptop (phones join the lines).
    essentialServices: section({
      name: "Essential Funeral Services",
      fields: { eyebrow: text(80), title: text(120), titleAccent: text(80), description: text(300), buttonLabel: text(40), image: image(), imageAlt: text(300) },
      items: { label: "Service Cards", addLabel: "Add Card", fixed: true, fields: { title: req(80), text: text(300), photo: image(), photoAlt: text(200), iconImage: image(), iconImageAlt: text(200), href: link() } },
      defaults: {
        eyebrow: "Our Services",
        title: "Essential Funeral",
        titleAccent: "Services",
        description: "Complete and respectful support for every step of the final journey.",
        buttonLabel: "More Information",
        image: "/images/services/essential/bg.webp",
        imageAlt: "Priest reading scriptures with puja offerings at the ghats",
        items: [
          { title: "Transportation & Repatriation", text: "Dignified and timely transfer from\nhome, hospital or any location\nwith care and respect.", photo: "/images/services/essential/transportation.webp", photoAlt: "Moksha Voyage hearse van for dignified transportation", iconImage: "/images/services/essential/icon-transportation.webp", iconImageAlt: "Transportation & Repatriation icon", href: "/services/transportation-and-repatriation" },
          { title: "Mortuary & Preservation", text: "Safe, hygienic and medically\ncompliant preservation with\nprofessional care.", photo: "/images/services/essential/mortuary.webp", photoAlt: "Mortuary cold storage chamber for safe preservation", iconImage: "/images/services/essential/icon-mortuary.webp", iconImageAlt: "Mortuary & Preservation icon", href: "/services/mortuary-preservation" },
          { title: "Cremation & Antim Sanskar", text: "Complete cremation with all\nHindu rituals, Vedic guidance\nand on-ground support.", photo: "/images/services/essential/cremation.webp", photoAlt: "Funeral pyre burning at the ghats at sunset", iconImage: "/images/services/essential/icon-cremation.webp", iconImageAlt: "Cremation & Antim Sanskar icon", href: "/services/cremation-antim-sanskar" },
          { title: "Religious Rituals & Ceremonies", text: "Asthi Sanchayan, Visarjan and\nall related rituals performed\nas per tradition.", photo: "/images/services/essential/rituals.webp", photoAlt: "Brass puja items, diya and flowers for Hindu rituals", iconImage: "/images/services/essential/icon-rituals.webp", iconImageAlt: "Religious Rituals & Ceremonies icon", href: "/services/religious-rituals-ceremonies" },
          { title: "Documentation & Legal Assistance", text: "Support with required documents,\npermits and other statutory\nformalities.", photo: "/images/services/essential/documentation.webp", photoAlt: "Approved documents with a rubber stamp", iconImage: "/images/services/essential/icon-documentation.webp", iconImageAlt: "Documentation & Legal Assistance icon", href: "/services/documentation-legal-assistance" },
          { title: "Family Assistance & Coordination", text: "End-to-end support, updates\nand coordination to help families\nthrough every step with ease.", photo: "/images/services/essential/family.webp", photoAlt: "Hands held together in comfort and support", iconImage: "/images/services/essential/icon-family.webp", iconImageAlt: "Family Assistance & Coordination icon", href: "/services/family-assistance-coordination" },
        ],
      },
    }),
    ritualsCeremonies: section({
      name: "Religious Rituals & Ceremonies",
      fields: { title: text(120), titleAccent: text(80), description: text(300), buttonLabel: text(40), image: image(), imageAlt: text(300) },
      items: { label: "Ritual Cards", addLabel: "Add Card", fixed: true, fields: { title: req(80), text: text(300), photo: image(), photoAlt: text(200), iconImage: image(), iconImageAlt: text(200), href: link() } },
      defaults: {
        title: "Our Religious Rituals &",
        titleAccent: "Ceremonies",
        description: "Complete support for all essential and post-funeral rituals as per your family’s tradition and faith.",
        buttonLabel: "More Information",
        image: "/images/services/rituals/bg.webp",
        imageAlt: "Woman praying with folded hands beside diyas at the ghats",
        items: [
          { title: "Pandit / Purohit Support", text: "Experienced and verified priests\nfor all rituals, ceremonies\nand guidance.", photo: "/images/services/rituals/pandit.webp", photoAlt: "Brass kalash, diya, rudraksha mala and scriptures for a pandit's puja", iconImage: "/images/services/rituals/icon-pandit.webp", iconImageAlt: "Pandit / Purohit Support icon", href: "/services/pandit-purohit-support" },
          { title: "Asthi Visarjan", text: "Dignified arrangement for\nthe immersion of ashes at\nsacred locations.", photo: "/images/services/rituals/asthi.webp", photoAlt: "Floating diya and flower petals on the river for Asthi Visarjan", iconImage: "/images/services/rituals/icon-asthi.webp", iconImageAlt: "Asthi Visarjan icon", href: "/services/asthi-visarjan" },
          { title: "Pind Daan", text: "Complete arrangements for\nPind Daan at sacred places\n(e.g., Gaya, Haridwar).", photo: "/images/services/rituals/pind-daan.webp", photoAlt: "Rice pinds on a banana leaf with flowers for Pind Daan", iconImage: "/images/services/rituals/icon-pind-daan.webp", iconImageAlt: "Pind Daan icon", href: "/services/pind-daan" },
          { title: "Tarpan", text: "Ritual offerings for peace\nand the spiritual journey\nof the departed.", photo: "/images/services/rituals/tarpan.webp", photoAlt: "Water offered from a brass vessel into the river during Tarpan", iconImage: "/images/services/rituals/icon-tarpan.webp", iconImageAlt: "Tarpan icon", href: "/services/tarpan" },
          { title: "Shradh", text: "Complete coordination for\nShradh ceremonies as per\ncustoms and traditions.", photo: "/images/services/rituals/shradh.webp", photoAlt: "Diya, flowers and offerings on a banana leaf for Shradh", iconImage: "/images/services/rituals/icon-shradh.webp", iconImageAlt: "Shradh icon", href: "/services/shradh" },
          { title: "Terahvi (13th Day) & Barsi", text: "Support for the 13th-day ritual\n(Terahvi) and annual remembrance\n(Barsi) with complete arrangements.", photo: "/images/services/rituals/terahvi.webp", photoAlt: "Diya beside a 13th Day calendar for the Terahvi ceremony", iconImage: "/images/services/rituals/icon-terahvi.webp", iconImageAlt: "Terahvi (13th Day) & Barsi icon", href: "/services/terahvi-barsi" },
        ],
      },
    }),
    additionalServices: section({
      name: "Additional & Specialised Services",
      fields: { eyebrow: text(80), title: text(120), titleAccent: text(80), description: text(300), buttonLabel: text(40), image: image(), imageAlt: text(300) },
      // bullets: the three ticked points, one per line
      items: { label: "Service Cards", addLabel: "Add Card", fixed: true, fields: { title: req(80), text: text(300), bullets: text(400), photo: image(), photoAlt: text(200), iconImage: image(), iconImageAlt: text(200), href: link() } },
      defaults: {
        eyebrow: "Our Services",
        title: "Additional &",
        titleAccent: "Specialised Services",
        description: "Extended support to meet specific family needs with care, tradition and convenience.",
        buttonLabel: "For More Information",
        image: "/images/services/additional/bg.webp",
        imageAlt: "Ghats of the Ganga at sunset",
        items: [
          { title: "International\nRepatriation", text: "Complete assistance for the\ndignified transportation of\nmortal remains or ashes\nacross countries.", bullets: "Global Documentation\nAirport & Airline Coordination\nIndia Arrival & Ritual Arrangements", photo: "/images/services/additional/repatriation.webp", photoAlt: "Aeroplane flying at sunset for international repatriation", iconImage: "/images/services/additional/icon-repatriation.webp", iconImageAlt: "International Repatriation icon", href: "/services/international-repatriation" },
          { title: "Floral\nDecoration & Venue", text: "Aesthetic and respectful floral\narrangements with suitable\nvenue setup for rituals\nand ceremonies.", bullets: "Floral & Ritual Décor\nVenue Selection & Setup\nCustom Arrangements", photo: "/images/services/additional/floral.webp", photoAlt: "Floral arch and white drapes decorating a ceremony venue", iconImage: "/images/services/additional/icon-floral.webp", iconImageAlt: "Floral Decoration & Venue icon", href: "/services/floral-decoration-venue" },
          { title: "Brahmin Bhoj &\nCatering", text: "Complete arrangement for\nBrahmin Bhoj and sattvik\ncatering as per tradition\nand family preference.", bullets: "Brahmin Bhoj Coordination\nSattvik & Traditional Catering\nHygienic, Quality & Timely Service", photo: "/images/services/additional/catering.webp", photoAlt: "Thali of sattvik dishes for Brahmin Bhoj", iconImage: "/images/services/additional/icon-catering.webp", iconImageAlt: "Brahmin Bhoj & Catering icon", href: "/services/brahmin-bhoj-catering" },
          { title: "Travel &\nAccommodation", text: "Convenient travel and\ncomfortable stay arrangements\nfor family members and guests.", bullets: "Travel Booking (Air / Train / Road)\nHotel & Guest House Arrangements\nLocal Transport & On-Ground Support", photo: "/images/services/additional/travel.webp", photoAlt: "Hotel room with a made bed for family accommodation", iconImage: "/images/services/additional/icon-travel.webp", iconImageAlt: "Travel & Accommodation icon", href: "/services/travel-and-accommodation" },
          { title: "Live Streaming &\nMemorial", text: "Digital support to stay connected\nand preserve cherished memories\nfor family and loved ones.", bullets: "Live Streaming of Rituals\nMemorial Video / Tribute Creation\nSecure & Private Access for Family", photo: "/images/services/additional/streaming.webp", photoAlt: "Video camera live streaming a memorial ceremony", iconImage: "/images/services/additional/icon-streaming.webp", iconImageAlt: "Live Streaming & Memorial icon", href: "/services/live-streaming-memorial" },
          { title: "Pre-Planning\nAssistance", text: "Plan in advance for peace of mind,\nwith personalised guidance and\ncomplete service planning as per\nyour wishes and traditions.", bullets: "Pre-Arrangement Consultation\nService Planning & Documentation\nFamily Guidance & Cost Clarity", photo: "/images/services/additional/pre-planning.webp", photoAlt: "Pre-planning checklist with a pen", iconImage: "/images/services/additional/icon-pre-planning.webp", iconImageAlt: "Pre-Planning Assistance icon", href: "/services/pre-planning-assistance" },
        ],
      },
    }),
    sewaChoices: section({
      name: "Three Sewa Choices",
      fields: { title: text(120), tagline: text(200), sideNote: text(200), description: text(400), buttonLabel: text(40), image: image(), imageAlt: text(300) },
      // scope / bullets (key inclusions) / duration: one line per row, as printed on laptop
      items: { label: "Sewa Packages", addLabel: "Add Package", fixed: true, fields: { title: req(80), subtitle: text(120), photo: image(), photoAlt: text(200), description: text(300), bullets: text(500), duration: text(300), href: link() } },
      defaults: {
        title: "Three Sewa Choices,",
        tagline: "from cremation-day support to a 13-day sacred family journey",
        sideNote: "Honouring Traditions\nSupporting Families\nWith Care & Devotion",
        description: "Thoughtfully designed sewa packages to support families with dignity, spiritual guidance and complete coordination,\nfrom the time of cremation to the sacred rituals of the 13th day.",
        buttonLabel: "More Information",
        image: "/images/services/sewa/bg.webp",
        imageAlt: "Woman praying with folded hands beside a brass diya",
        items: [
          { title: "Samman Sewa", subtitle: "Cremation-Day Sewa Support", photo: "/images/services/sewa/samman.webp", photoAlt: "Funeral pyre with marigold flowers on the day of cremation", description: "Dignified and complete support\nfor cremation on the day of need.", bullets: "Family coordination & guidance\nPandit ji (home & crematorium)\nRitual kit (samagri)\nHearse/last-journey vehicle (local)\nDocumentation & formalities", duration: "Cremation day only\n(with cremation support).", href: "/services/samman-sewa" },
          { title: "Shraddha Sewa", subtitle: "Cremation to Asthi Visarjan Sewa", photo: "/images/services/sewa/shraddha.webp", photoAlt: "Brass urn with flowers at the ghats for Asthi Visarjan", description: "Complete support from cremation\nto Asthi Sanchayan and Asthi Visarjan.", bullets: "All Samman Sewa services\nAsthi Sanchayan (collection of ashes)\nAsthi Visarjan arrangements\n(vehicle, Pandit ji, Kalash)\nRequired documentation & guidance", duration: "From cremation day to\nAsthi Visarjan (typically within 1–3 days,\nas per family preference).", href: "/services/shraddha-sewa" },
          { title: "Moksha Sankalp Sewa", subtitle: "Complete 13-Day Ritual Sewa", photo: "/images/services/sewa/moksha.webp", photoAlt: "Diya and flowers at the ghats at sunrise", description: "Comprehensive support from\ncremation to the completion of the\n13th-day rituals (including Shraddha).", bullets: "All Shraddha Sewa services\nDay 10–13 ritual coordination & Pandit support\nBrahmin Bhoj (up to approved count)\nHaridwar travel for Asthi Visarjan (optional)\nFamily guidance throughout the 13 days", duration: "From cremation day to the\n13th-day ritual (complete family support).", href: "/services/moksha-sankalp-sewa" },
        ],
      },
    }),
    servicesFaq: section({
      name: "FAQs",
      fields: {
        title: text(120),
        titleAccent: text(120),
        description: text(300),
        panelTitle: text(80),
        panelTitleAccent: text(80),
        panelText: text(400),
        image: image(),
        imageAlt: text(300),
        panelImage: image(),
        panelImageAlt: text(300),
      },
      // answer: on laptop each line is printed as written ("\n" = new line); **bold** for bold words
      items: { label: "Questions", addLabel: "Add Question", max: 8, fields: { question: req(200), answer: req(600) } },
      defaults: {
        title: "Frequently Asked",
        titleAccent: "Questions (FAQs)",
        description: "Find answers to common questions about our funeral, ritual and related support services.",
        panelTitle: "Still Have a",
        panelTitleAccent: "Question?",
        panelText: "Our care team is here to\nprovide clear information\nand personal guidance\nfor your specific needs.",
        image: "/images/services/faq/bg.webp",
        imageAlt: "Light background with green leaves",
        panelImage: "/images/services/faq/panel-woman.webp",
        panelImageAlt: "Woman greeting with folded hands (namaste)",
        items: [
          { question: "What services does Moksha Voyage provide?", answer: "We provide complete end-of-life support, including body transportation, cremation arrangements,\nreligious rituals, documentation, ash immersion (Asthi Visarjan) and 13-day (Shraddha) ritual coordination." },
          { question: "How quickly can you arrange transportation after a demise?", answer: "We can arrange transportation within a few hours, depending on location and availability. Our team\ncoordinates promptly to ensure a smooth and respectful process." },
          { question: "Do you provide support for Asthi Visarjan?", answer: "Yes, we handle all arrangements for Asthi Visarjan, including travel, permits, and coordination at the\ndesignated location (e.g., Haridwar, Gaya, Rishikesh, etc.)." },
          { question: "What is the difference between Samman, Shraddha and Moksha Sankalp Sewa?", answer: SERVICES_FAQ_SEWA.answer },
          { question: "Can you help with documentation and permits?", answer: "Yes, we assist with death certificates, cremation permits, travel documents and other necessary paperwork\nto make the process hassle-free for your family." },
          { question: "Do you provide services for NRIs or international repatriation?", answer: "Yes, we offer complete support for NRIs, including international repatriation, documentation, and coordination\nwith overseas authorities and airlines." },
          { question: "Are religious rituals and priest arrangements included in the packages?", answer: "Yes, all our packages include experienced Vedic priests, samagri and complete coordination of religious rituals\nas per your tradition and faith." },
          { question: "Can I book your services in advance (pre-planning)?", answer: "Yes, we offer pre-planning services so your family is prepared and relieved at the time of need." },
        ],
      },
    }),
    // The three round icons of the "Still Have a Question?" panel sit at fixed places in the picture
    servicesFaqPoints: section({
      name: "FAQs – Panel Points",
      fields: {},
      items: { label: "Points", addLabel: "Add Point", fixed: true, fields: { title: req(80), iconImage: image(), iconImageAlt: text(200) } },
      defaults: {
        items: [
          { title: "Personal\nGuidance", iconImage: "/images/services/faq/icon-guidance.webp", iconImageAlt: "Personal Guidance icon" },
          { title: "Clear\nInformation", iconImage: "/images/services/faq/icon-information.webp", iconImageAlt: "Clear Information icon" },
          { title: "Support\nat Every Step", iconImage: "/images/services/faq/icon-support.webp", iconImageAlt: "Support at Every Step icon" },
        ],
      },
    }),
  },
});
