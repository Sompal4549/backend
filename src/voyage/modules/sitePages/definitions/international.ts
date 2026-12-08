import { quickAnswersSection } from "./quickAnswers";
import { image, link, oneLine, page, req, rich, section, SectionDef, text, withIconUploads } from "../sitePages.fields";
import { INTERNATIONAL_ICON_URLS } from "./international.icons";

/**
 * Website "/international" (components/international/*).
 *
 * The section icons are drawn in code (one per slot), so most lists here are `fixed`: their text
 * (and photos, where a card has one) can be changed, but items cannot be added. "\n" in a text is
 * a line break on laptop / desktop; **double asterisks** mark bold words. Descriptions are edited with
 * the rich text editor (bold, italic, links, alignment). Every picture has its own alt text field.
 */
const definition = page({
  key: "international",
  title: "International",
  path: "/international",
  seo: {
    metaTitle: "International Funeral Services | Moksha Voyage",
    metaDescription:
      "Supporting families across borders: body repatriation to India, ashes transportation, embassy documentation and coordination with airlines and local authorities.",
    h1Tag: "UK – India Repatriation Services with Dignity & Care",
    breadcrumbName: "International",
  },
  sections: {
    hero: section({
      name: "Hero",
      fields: {
        eyebrow: text(120),
        title: text(200),
        // Italic word before the orange part ("with")
        titleItalic: text(40),
        titleAccent: text(120),
        description: rich(800),
        primaryLabel: text(80),
        primaryHref: link(),
        secondaryLabel: text(60),
        // empty = call the site's phone number (Header, Footer & Contact Details)
        secondaryHref: link(),
        image: image(),
        imageAlt: text(300),
      },
      items: {
        label: "Feature Ribbon",
        addLabel: "Add Feature",
        fixed: true,
        fields: { title: req(80), text: text(150) },
      },
      defaults: {
        eyebrow: "International Funeral Services",
        title: "UK – India\nRepatriation Services",
        titleItalic: "with",
        titleAccent: "Dignity & Care",
        description:
          "Complete support for bringing your loved one’s\nmortal remains from the United Kingdom (UK) to\nIndia, with end-to-end coordination, legal\nclearances and compassionate assistance.",
        primaryLabel: "Request International Assistance",
        primaryHref: "/contact-us",
        secondaryLabel: "Speak to Our Team",
        secondaryHref: "",
        image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215010/moksha-voyage/international/hero.webp",
        imageAlt: "UK to India Repatriation Services with Dignity & Care",
        items: [
          { title: "Repatriation\nUK to India", text: "Complete coordination\nand transport of mortal remains" },
          { title: "Legal &\nDocumentation Support", text: "Death certificate, consular\nand customs clearances" },
          { title: "Transit &\nAirport Assistance", text: "Safe, compliant and\nhassle-free handling" },
          { title: "Final Rites\nin India", text: "Cremation and rituals as per\nfamily’s religious traditions" },
          { title: "Family Care &\nCoordination", text: "A dedicated team for\nupdates and complete support" },
        ],
      },
    }),
    servicesWorldwide: section({
      name: "Our International Services",
      fields: { eyebrow: text(120), title: text(150), titleAccent: text(80), description: rich(800), image: image(), imageAlt: text(300) },
      items: {
        label: "Service Cards",
        addLabel: "Add Card",
        fixed: true,
        fields: { photo: image(), photoAlt: text(200), title: req(80), text: text(200), href: link() },
      },
      defaults: {
        eyebrow: "Our International Services",
        title: "International Repatriation",
        titleAccent: "Services",
        description: "Complete end-to-end support for repatriation from the UK to India, with care, compliance and compassion.",
        image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215011/moksha-voyage/international/repatriation.webp",
        imageAlt: "UK London to India Repatriation route",
        items: [
          { photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215012/moksha-voyage/international/body_repatriation.webp", photoAlt: "Body Repatriation", title: "Body Repatriation", text: "Dignified and compliant\ntransportation of the\ndeceased to India.", href: "/contact-us" },
          { photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215013/moksha-voyage/international/ashes_repatriation.webp", photoAlt: "Ashes Repatriation", title: "Ashes Repatriation", text: "Safe and respectful\ntransfer of mortal\nremains (ashes) to India.", href: "/contact-us" },
          { photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215015/moksha-voyage/international/documentation.webp", photoAlt: "Documentation", title: "Documentation", text: "Complete legal, consular\nand regulatory approvals\nand clearances.", href: "/contact-us" },
          { photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215016/moksha-voyage/international/airport_coordination.webp", photoAlt: "Airport Coordination", title: "Airport Coordination", text: "Arrangements from\norigin to final\nhandover in India.", href: "/contact-us" },
          { photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215018/moksha-voyage/international/funeral_and_ritual.webp", photoAlt: "Funeral & Ritual Support", title: "Funeral & Ritual Support", text: "Complete support for\ncremation, rituals and\n13-day coordination.", href: "/contact-us" },
          { photo: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215019/moksha-voyage/international/family_assistance.webp", photoAlt: "Family Assistance", title: "Family Assistance", text: "A dedicated coordinator\nto guide and support\nyour family at every step.", href: "/contact-us" },
        ],
      },
    }),
    repatriationCoverage: section({
      name: "Repatriation Coverage",
      fields: { eyebrow: text(120), title: text(120), titleAccent: text(120), description: rich(1000), image: image(), imageAlt: text(300) },
      items: {
        label: "Coverage Cards",
        addLabel: "Add Card",
        fixed: true,
        fields: { title: req(80), text: text(200) },
      },
      defaults: {
        eyebrow: "OUR INTERNATIONAL COVERAGE",
        title: "UK – INDIA",
        titleAccent: "Repatriation Support",
        description:
          "A complete, end-to-end solution for the respectful transportation of\nmortal remains and ashes between the United Kingdom and India, with\nfull compliance, coordination and cultural sensitivity.",
        image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215021/moksha-voyage/international/repatriation_support.webp",
        imageAlt: "UK – INDIA Repatriation Support",
        items: [
          { title: "International\nTransportation", text: "Airline booking,\ncargo handling\nand secure transfer" },
          { title: "Documentation\n& Compliance", text: "Permits, NOCs, consular\nformalities and\nregulatory clearances" },
          { title: "Customs &\nConsular Support", text: "Guidance for embassy,\nimmigration and\ncustoms processes" },
          { title: "Safe & Dignified\nHandling", text: "Respectful, secure and\nstandardized handling\nat every stage" },
          { title: "Ritual &\nCultural Support", text: "Assistance for last rites,\nritual requirements and\nfamily preferences" },
          { title: "Family\nCoordination", text: "Regular updates, travel\nassistance and\non-ground support" },
        ],
      },
    }),
    howItWorks: section({
      name: "How It Works: Heading & Steps",
      fields: { eyebrow: text(120), title: text(120), titleAccent: text(120), description: rich(1000), stepsTitle: text(60), image: image(), imageAlt: text(300) },
      items: {
        label: "Steps",
        addLabel: "Add Step",
        fixed: true,
        fields: { title: req(100) },
      },
      defaults: {
        eyebrow: "Our International Coverage",
        title: "UK – INDIA",
        titleAccent: "Repatriation Support",
        description:
          "A complete, end-to-end solution for the respectful transportation of\nmortal remains and ashes from the United Kingdom to India, with full\ncompliance, coordination and cultural sensitivity.",
        stepsTitle: "How It Works",
        image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215022/moksha-voyage/international/how_it_works.webp",
        imageAlt: "UK – India Repatriation Support",
        items: [
          { title: "Enquiry &\nInitial\nConsultation" },
          { title: "Documentation\n& Approvals" },
          { title: "Transport &\nInternational\nTransfer" },
          { title: "Customs\nClearance &\nHandover" },
          { title: "Final Support\nto the Family" },
        ],
      },
    }),
    howItWorksManage: section({
      name: "How It Works: What We Manage",
      fields: { title: text(60) },
      items: {
        label: "Items",
        addLabel: "Add Item",
        fixed: true,
        fields: { text: req(150) },
      },
      defaults: {
        title: "What We Manage",
        items: [
          "Repatriation of mortal remains / ashes (UK ⇔ India)",
          "Airline booking and cargo coordination",
          "Consular, immigration and customs formalities",
          "All required documents, permits & NOCs",
          "Safe, respectful and compliant handling",
          "Coordination with authorities in both countries",
          "Ground support and final handover to the family",
        ].map((t) => ({ text: t })),
      },
    }),
    howItWorksKeyInfo: section({
      name: "How It Works: Key Information",
      fields: { title: text(60) },
      items: {
        label: "Key Information",
        addLabel: "Add Row",
        fixed: true,
        fields: { title: req(80), text: text(250) },
      },
      defaults: {
        title: "Key Information",
        items: [
          { title: "Estimated Time (SLA)", text: "Typically 2 – 5 working days*" },
          { title: "Mode of Transport", text: "By air (cargo / dedicated airline process)" },
          { title: "Key Documents", text: "Death certificate, embalming (if required),\nNOC, consular & customs clearances" },
          { title: "Coverage", text: "UK (London & other major cities) ⇔\nIndia (all major cities)" },
        ],
      },
    }),
    howItWorksCommitment: section({
      name: "How It Works: Our Commitment",
      fields: { title: text(40), titleAccent: text(60) },
      items: {
        label: "Commitments",
        addLabel: "Add Commitment",
        fixed: true,
        fields: { title: req(60), subtitle: text(80) },
      },
      defaults: {
        title: "Our",
        titleAccent: "Commitment",
        items: [
          { title: "Dignity & Respect", subtitle: "at Every Step" },
          { title: "Full Compliance", subtitle: "& Transparency" },
          { title: "Trusted &", subtitle: "Experienced Team" },
          { title: "24/7", subtitle: "Support & Updates" },
        ],
      },
    }),
    whyChooseUs: section({
      name: "Why Choose Us",
      fields: { title: text(80), titleAccent: text(80), description: rich(600), image: image(), imageAlt: text(300) },
      items: {
        label: "Reasons",
        addLabel: "Add Reason",
        fixed: true,
        fields: { title: req(80), subtitle: text(200) },
      },
      defaults: {
        title: "Why",
        titleAccent: "Choose Us",
        description: "A Trusted Partner for Dignified, Culturally Aligned and End-to-End Final Journey Support",
        image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215023/moksha-voyage/international/why_choose_us.webp",
        imageAlt: "Why Choose Us",
        items: [
          { title: "Dignity & Respect", subtitle: "A compassionate,\nfamily-first approach." },
          { title: "Vedic Traditions", subtitle: "Rituals as per authentic\nHindu customs and beliefs." },
          { title: "End-to-End Care", subtitle: "From immediate support\nto 13-day rituals and beyond." },
          { title: "Expert & Verified Team", subtitle: "Experienced, trained and\nculturally sensitive professionals." },
          { title: "Dedicated Logistics", subtitle: "Hearse, ambulance, travel\nand repatriation support\n(India & UK)." },
          { title: "Complete Compliance", subtitle: "Documentation, permissions\nand coordination, handled\nwith care." },
          { title: "Wider Service Reach", subtitle: "Operational in Ghaziabad\n(NCR) with Delhi & Noida\ncoming soon." },
          { title: "Transparent & Fair", subtitle: "Clear processes,\ndefined packages and\nno hidden costs." },
          { title: "Trusted & Accountable", subtitle: "An initiative of\nNamo Gange Wellness\nPvt. Ltd." },
          { title: "Global Assistance", subtitle: "International repatriation\nand family coordination\n(UK corridor)." },
        ],
      },
    }),
    ourProcess: section({
      name: "Our Process",
      fields: { eyebrow: text(80), title: text(120), titleAccent: text(120), description: rich(800), image: image(), imageAlt: text(300), centerImage: image(), centerImageAlt: text(300) },
      items: {
        label: "Process Steps",
        addLabel: "Add Step",
        fixed: true,
        fields: { title: req(80), text: text(250) },
      },
      defaults: {
        eyebrow: "OUR PROCESS",
        title: "How UK – India",
        titleAccent: "Repatriation Works",
        description: "A seamless, respectful and end-to-end process to bring your loved one back to India with dignity and care.",
        image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215024/moksha-voyage/international/our_process.webp",
        imageAlt: "How UK – India Repatriation Works",
        centerImage: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215025/moksha-voyage/international/our_process_center.webp",
        centerImageAlt: "The repatriation journey: support team, passport and documents, aircraft cargo loading and final rites with a diya and flowers",
        items: [
          { title: "Contact &\nInitial Support", text: "Reach out to our expert team\nfor immediate guidance,\ncase assessment and\nrequired assistance." },
          { title: "Documentation\n& Approvals", text: "Complete legal and regulatory\nrequirements, including death\ncertificate, NOCs and\nconsular clearances." },
          { title: "International\nTransportation", text: "Arrange safe, secure and\ncompliant transfer of\nmortal remains or ashes\nfrom the UK to India." },
          { title: "India Arrival &\nCustoms Clearance", text: "Coordinate airport arrival,\ncustoms clearance and\nformal handover to\nthe family." },
          { title: "Final Rites &\nFamily Care", text: "Support for cremation, rituals\nand other religious observances\nas per family's wishes\nand traditions." },
        ],
      },
    }),
    legalDocuments: section({
      name: "Legal Documents",
      fields: { eyebrow: text(80), title: text(120), titleAccent: text(80), description: rich(800), disclaimer: text(400), image: image(), imageAlt: text(300) },
      items: {
        label: "Documents",
        addLabel: "Add Document",
        fixed: true,
        fields: { title: req(100), subtitle: text(200) },
      },
      defaults: {
        eyebrow: "LEGAL DOCUMENTS",
        title: "Key Documents for",
        titleAccent: "Repatriation",
        description: "Essential documents typically required for the lawful transportation of\nmortal remains from the UK to India.",
        disclaimer: "The above list is indicative and may vary as per Government policies and specific case requirements.",
        image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215026/moksha-voyage/international/legal_documents.webp",
        imageAlt: "Key Documents for Repatriation",
        items: [
          { title: "Death Certificate", subtitle: "UK-issued certificate confirming the death." },
          { title: "Identification Proof", subtitle: "Passport or valid Government ID." },
          { title: "Embalming &\nMedical Certificate", subtitle: "Preservation and fitness for transport." },
          { title: "Air Transport\nNOC / Permit", subtitle: "Airline approvals for mortal remains." },
          { title: "Customs Clearance\nDocuments", subtitle: "Approvals for export from the UK and import to India." },
          { title: "Consulate\nEndorsement", subtitle: "Attestation by the Indian Consulate (UK)." },
          { title: "Police Clearances\n(UK)", subtitle: "Clearance for release and transportation." },
          { title: "Coffin / Casket\nCompliance Certificate", subtitle: "Confirms compliance with airline standards." },
          { title: "Cause of Death /\nCoroner's Report", subtitle: "Report on the cause of death." },
          { title: "Import Clearance\n(India)", subtitle: "Permission for arrival and release in India." },
          { title: "No Objection\nCertificate (NOC)", subtitle: "Approval from concerned authorities." },
          { title: "Additional Documents\n(If Required)", subtitle: "Other documents as per airline or regulatory needs." },
        ],
      },
    }),
    lastRitesIndia: section({
      name: "Last Rites in India",
      fields: {
        title: text(80),
        titleAccent: text(80),
        description: rich(800),
        description2: rich(1600),
        coverageTitle: text(120),
        coverageDescription: rich(800),
        image: image(),
        imageAlt: text(300),
      },
      items: {
        label: "Cards (one point per line)",
        addLabel: "Add Card",
        fixed: true,
        fields: { title: req(80), text: text(600) },
      },
      defaults: {
        title: "Last Rites",
        titleAccent: "in India",
        description:
          "A sacred tradition, a cultural responsibility, and a final journey that we help you complete with dignity, care and full support.",
        description2:
          "In India, the final rites are performed with deep spiritual meaning, blending Vedic traditions, family customs and regional practices. Our team helps families manage the entire process — from immediate arrangements at home or hospital to the completion of post-cremation rituals.",
        coverageTitle: "Our Service Coverage in India:",
        coverageDescription: "Currently operational in **Ghaziabad (NCR)**, with **Delhi** and **Noida** coming soon.",
        image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215027/moksha-voyage/international/last_rites.webp",
        imageAlt: "Ghats of the Ganga at sunrise with a brass kalash, diya, incense and flowers for the last rites",
        items: [
          { title: "Traditional\nCremation Support", text: "Arrangements at home or hospital\nBody transportation (hearse)\nCremation at a designated ghat\nOn-ground coordination" },
          { title: "Ritual &\nReligious Guidance", text: "Support from experienced pandit\nGuidance as per family traditions\nArrangement of required ritual items" },
          { title: "Post-Cremation\nRituals", text: "Asthi sanchayan & visarjan\n10th–13th day ceremonies (as per custom)\nPandit and venue arrangements" },
          { title: "Respectful &\nHassle-Free Support", text: "Documentation and permissions\nLogistics and coordination\nTransparent process and updates" },
        ],
      },
    }),
    lastRitesPillars: section({
      name: "Last Rites in India: Pillars",
      fields: {},
      items: {
        label: "Pillars",
        addLabel: "Add Pillar",
        fixed: true,
        fields: { title: req(80) },
      },
      defaults: {
        items: [
          "Compassionate\n& Respectful Care",
          "Culturally\nRooted Support",
          "Experienced\n& Trusted Team",
          "24x7\nHelpline Support",
          "End-to-End\nCoordination",
          "Transparency\n& Family Trust",
        ].map((title) => ({ title })),
      },
    }),
    faq: section({
      name: "FAQs",
      fields: {
        title: text(80),
        titleAccent: text(80),
        subtitle: text(200),
        supportTitle: text(80),
        supportTitleAccent: text(120),
        supportSubtitle: text(150),
        image: image(),
        imageAlt: text(300),
      },
      items: {
        label: "Questions & Answers",
        addLabel: "Add FAQ",
        max: 10,
        fields: { question: req(300), answer: req(3000) },
      },
      defaults: {
        title: "Frequently Asked",
        titleAccent: "Questions",
        subtitle: "About International Funeral Services & Repatriation (India & UK)",
        supportTitle: "International",
        supportTitleAccent: "Repatriation Support",
        supportSubtitle: "Dignified, Compliant and Hassle-Free",
        image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794215029/moksha-voyage/international/faq.webp",
        imageAlt: "A woman greeting with folded hands (namaste) beside the ghats",
        items: [
          { question: "What is repatriation of a deceased person?", answer: "Repatriation is the respectful and legal process of transferring a deceased person's mortal remains from one country to another, with complete documentation, airline coordination and customs clearance." },
          { question: "Do you arrange repatriation from the UK to India?", answer: "Yes. We coordinate the complete journey from the UK to India with documentation, embalming, coffin, airline cargo and the final handover to your family." },
          { question: "What documents are required for international repatriation?", answer: "Usually the death certificate, the deceased's passport, an embalming certificate, an NOC from the Indian mission and airline cargo forms. Our team guides you on every required clearance." },
          { question: "How long does the repatriation process usually take?", answer: "It typically takes 2 to 5 working days depending on consular formalities and flight schedules. We share clear timelines and keep you updated at every stage." },
          { question: "Do you arrange coffin, embalming and airline booking?", answer: "Yes. International-standard embalming, a sealed compliant coffin, airline cargo booking and ground transport in India are all managed end-to-end." },
          { question: "What is the expected cost for repatriation (UK to India)?", answer: "Costs depend on documentation, preparation requirements and airline freight rates. We offer transparent packages with full cost clarity upfront and no hidden fees." },
        ],
      },
    }),
    faqSupport: section({
      name: "FAQs: Repatriation Support Badges",
      fields: {},
      items: {
        label: "Badges",
        addLabel: "Add Badge",
        fixed: true,
        fields: { title: req(80), text: text(200) },
      },
      defaults: {
        items: [
          { title: "UK–India Repatriation", text: "End-to-end coordination from the UK to India." },
          { title: "Complete Documentation", text: "Death certificate, permits, NOC and customs clearance." },
          { title: "Professional Preparation", text: "Embalming, coffin (international standard)\n& dignified handling." },
          { title: "Seamless Logistics", text: "Airline cargo, ground transport and final\nrituals in India." },
        ],
      },
    }),
  },
});

// Lists whose icons are drawn in code: each icon can be replaced by an uploaded image (with alt text)
const iconAlt = (item: Record<string, string>) => `${oneLine(item.title)} icon`;
const ICON_LISTS: Record<string, (item: Record<string, string>) => string> = {
  hero: iconAlt,
  servicesWorldwide: iconAlt,
  repatriationCoverage: iconAlt,
  howItWorks: iconAlt,
  howItWorksKeyInfo: iconAlt,
  howItWorksCommitment: (item) => `${oneLine(`${item.title} ${item.subtitle ?? ""}`)} icon`,
  whyChooseUs: iconAlt,
  ourProcess: iconAlt,
  legalDocuments: iconAlt,
  lastRitesIndia: iconAlt,
  lastRitesPillars: iconAlt,
  faq: () => "Question icon",
  faqSupport: iconAlt,
};

/** The list's icon uploads, starting from the Cloudinary copy of each drawn icon */
const withIcons = (key: string, def: SectionDef): SectionDef => {
  const urls = INTERNATIONAL_ICON_URLS[key] ?? [];
  const withUploads = withIconUploads(def, ICON_LISTS[key]);
  return {
    ...withUploads,
    defaults: {
      ...withUploads.defaults,
      items: withUploads.defaults.items?.map((item, i) => ({ ...item, iconImage: item.iconImage || urls[i % urls.length] || "" })),
    },
  };
};

const quickAnswers = quickAnswersSection("international");

export const internationalPage = {
  ...definition,
  sections: {
    ...Object.fromEntries(Object.entries(definition.sections).map(([key, def]) => [key, ICON_LISTS[key] ? withIcons(key, def) : def])),
    ...(quickAnswers ? { quickAnswers } : {}),
  },
};
