/**
 * The new pages of the keyword strategy (section 5): area pages, cremation-ground pages, service / cost pages, the UK
 * pages and the Hindi pages. Each is written once here and gives (1) its Pages & CMS definition (landing.page.ts), (2)
 * the content the website shows while the backend answers or when it cannot be reached (exported to the website as
 * lib/landingPages.json by scripts/export_landing_pages.ts).
 *
 * Section text: one paragraph per line; a line starting with "- " is a bullet, one starting with "1. " a numbered step.
 */
export type LandingLang = "en" | "hi";

export interface LandingSeed {
  key: string;
  path: string;
  /** Name in Pages & CMS and in the breadcrumb */
  title: string;
  lang: LandingLang;
  seo: { metaTitle: string; metaDescription: string; metaKeywords: string; h1Tag: string };
  eyebrow: string;
  intro: string;
  /** "Short answer": what search and AI answer engines quote */
  shortAnswer: string;
  sections: Array<[title: string, text: string]>;
  tableTitle?: string;
  /** "a | b | c" per row, the first row is the header */
  table?: string[];
  /** Address and timing of a place: left empty until the team has checked them (the page says they are confirmed on call) */
  place?: boolean;
  faqs: Array<[question: string, answer: string]>;
  related: Array<[title: string, href: string]>;
  /** Places named in the page's Service schema */
  areaServed?: string[];
}

export const PHONE = "+91 9220147229";
export const OFFICE = "Plot No. 12/29, Site II Industrial Area, Mohan Nagar, Ghaziabad 201007";

/** Labels of a page by language (editable per page in Pages & CMS) */
export const LABELS: Record<LandingLang, Record<string, string>> = {
  en: {
    shortAnswerLabel: "Short answer",
    updatedLabel: "Last updated",
    callLabel: `Call ${PHONE}`,
    enquiryLabel: "Send an enquiry",
    contentTitle: "",
    faqTitle: "Frequently asked questions",
    relatedTitle: "Related pages",
    placeTitle: "Address and timing",
    addressLabel: "Address",
    timingLabel: "Timing",
    verifiedLabel: "Checked on",
    pendingText: `The exact address and timing are confirmed by our team on call, so that you always get the current details: ${PHONE}.`,
    ctaTitle: "Need help right now?",
    ctaText: `Our team is available 24x7. Call ${PHONE} and we arrange the hearse, pandit, samagri and ghat on one call.`,
    breadcrumbHome: "Home",
  },
  hi: {
    shortAnswerLabel: "संक्षिप्त उत्तर",
    updatedLabel: "अंतिम अपडेट",
    callLabel: `कॉल करें ${PHONE}`,
    enquiryLabel: "पूछताछ भेजें",
    contentTitle: "",
    faqTitle: "अक्सर पूछे जाने वाले सवाल",
    relatedTitle: "संबंधित पेज",
    placeTitle: "पता और समय",
    addressLabel: "पता",
    timingLabel: "समय",
    verifiedLabel: "जाँच की तारीख",
    pendingText: `सही पता और समय हमारी टीम फ़ोन पर बताती है, ताकि आपको हमेशा ताज़ा जानकारी मिले: ${PHONE}.`,
    ctaTitle: "अभी मदद चाहिए?",
    ctaText: `हमारी टीम 24x7 उपलब्ध है। ${PHONE} पर कॉल करें, हम एक ही कॉल पर शव वाहन, पंडित, सामग्री और घाट की व्यवस्था करते हैं।`,
    breadcrumbHome: "होम",
  },
};
