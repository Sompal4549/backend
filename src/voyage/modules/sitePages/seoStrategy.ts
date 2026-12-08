/**
 * Keyword, AEO & GEO strategy (24 November 2026): the SEO each page should carry. One main keyword per page (so two
 * pages never compete for the same search), its secondary and Hindi / Hinglish keywords, a title of 30-70 characters
 * and a description of 120-160 (the lengths the SEO audit checks), and the page's H1 as the SEO record keeps it.
 *
 * These are the pages' STARTING SEO: sitePages.registry.ts and home2.defaults.ts use them as the defaults (a page
 * that has no record yet, and "Reset to Website Content"), and seoStrategy.upgrade.ts moves existing records to them
 * ONLY where the record still holds the previous default or is empty, so nothing an admin wrote is ever replaced.
 *
 * Keys are the Pages & CMS keys ("home" is the Home page).
 */
export interface PageSeoStrategy {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  h1Tag: string;
}

const PHONE = "+91 9220147229";

export const SEO_STRATEGY: Record<string, PageSeoStrategy> = {
  home: {
    metaTitle: "Funeral & Antim Sanskar Services Ghaziabad, Delhi NCR | Moksha Voyage",
    metaDescription: `24x7 Hindu antim sanskar, cremation, pandit, freezer box & UK to India repatriation in Ghaziabad & Delhi NCR. Call ${PHONE} for immediate help.`,
    metaKeywords:
      "funeral services in ghaziabad, antim sanskar services delhi ncr, cremation services delhi ncr, uk to india body repatriation, 24x7 funeral services near me, antim sanskar seva ghaziabad, shav vahan aur freezer box, last rites pandit delhi ncr",
    h1Tag: "Hindu Funeral & Antim Sanskar Services in Ghaziabad, Delhi NCR",
  },
  services: {
    metaTitle: "Complete Funeral & Last Rites Services, Delhi NCR | Moksha Voyage",
    metaDescription: "Transport, cremation, pandit, samagri, asthi visarjan & 13-day rituals as per Hindu tradition. Clear quotation, 24x7 support in Ghaziabad & NCR.",
    metaKeywords:
      "complete funeral services delhi ncr, funeral arrangements ghaziabad, last rites services, cremation packages delhi ncr, funeral service packages, antim sanskar packages, pura antim sanskar prabandh",
    h1Tag: "Complete Funeral, Cremation & Last Rites Services",
  },
  serviceCremationAntimSanskar: {
    metaTitle: "Antim Sanskar & Cremation Services in Ghaziabad | Moksha Voyage",
    metaDescription: `Hindu cremation with pandit, samagri, vastra and hearse. Wood or electric options at Ghaziabad & Delhi NCR ghats. 24x7: ${PHONE}.`,
    metaKeywords:
      "antim sanskar services ghaziabad, cremation services ghaziabad, hindu cremation services delhi ncr, wood cremation vs electric cremation, antim sanskar samagri, cremation ground booking, antim sanskar kaise hota hai, daah sanskar, shamshan ghat service, mukhagni",
    h1Tag: "Antim Sanskar & Cremation Services in Ghaziabad",
  },
  serviceTransportationAndRepatriation: {
    metaTitle: "Hearse Van & Dead Body Ambulance in Ghaziabad, Delhi NCR",
    metaDescription: `Dignified hearse, ambulance and intercity body transport from home or hospital in Ghaziabad, Noida & Delhi. 24x7 helpline ${PHONE}.`,
    metaKeywords:
      "dead body ambulance ghaziabad, hearse van ghaziabad, shav vahan service delhi ncr, dead body transport delhi to home town, mortuary van, antim yatra vahan, shav vahan ghaziabad, mritak sharir vahan, antim yatra gaadi",
    h1Tag: "Hearse Van & Body Transportation Service, Ghaziabad & Delhi NCR",
  },
  // The Mortuary & Freezer Box page of the website (the strategy's /services/freezer-box-on-rent): one page for this
  // topic, so the keyword is not split between two pages
  // The strategy's freezer-box SEO belongs to the new /services/freezer-box-on-rent page (definitions/landing/services.ts), so the two
  // pages never compete for the same search: this page is the general Mortuary & Preservation page. (Not in the document.)
  serviceMortuaryPreservation: {
    metaTitle: "Mortuary & Body Preservation Services | Moksha Voyage",
    metaDescription: `Mortuary and body preservation support in Ghaziabad & Delhi NCR: safe care of the body until the family is ready for antim sanskar. ${PHONE}.`,
    metaKeywords: "mortuary preservation services, body preservation before funeral, mortuary services Ghaziabad, dead body preservation, shav sanrakshan",
    h1Tag: "Mortuary & Body Preservation Services in Ghaziabad & Delhi NCR",
  },
  servicePanditPurohitSupport: {
    metaTitle: "Pandit for Last Rites & Antim Sanskar in Ghaziabad, Delhi NCR",
    metaDescription: `Verified pandits for antim sanskar, terahvi, shradh and pind daan as per your family tradition. Book 24x7. Call ${PHONE}.`,
    metaKeywords:
      "pandit for last rites ghaziabad, pandit for antim sanskar delhi ncr, pandit for terahvi, pandit for asthi visarjan, hindu priest for funeral, antim sanskar ke liye pandit, pandit ji for shradh, 13 din ka pandit",
    h1Tag: "Pandit / Purohit for Last Rites & Shraddha Rituals",
  },
  serviceAsthiVisarjan: {
    metaTitle: "Asthi Visarjan Services Garhmukteshwar & Haridwar | Moksha Voyage",
    metaDescription: `Asthi sanchayan and visarjan at Garhmukteshwar, Haridwar or Prayagraj with pandit, kalash and vehicle. Respectful arrangement. ${PHONE}.`,
    metaKeywords:
      "asthi visarjan services, asthi visarjan garhmukteshwar, asthi visarjan haridwar, asthi visarjan ganga, ashes immersion india, asthi sanchayan, asthi visarjan kab karna chahiye, asthi visarjan vidhi, ganga me asthi visarjan",
    h1Tag: "Asthi Visarjan Service at Garhmukteshwar, Haridwar & Other Tirthas",
  },
  servicePindDaan: {
    metaTitle: "Pind Daan Services in Gaya & Haridwar | Moksha Voyage",
    metaDescription: "Complete pind daan arrangements with pandit, samagri and travel support at Gaya, Haridwar and other sacred places. Enquire now.",
    metaKeywords:
      "pind daan services, pind daan in gaya, pind daan in haridwar, pind daan vidhi, pind daan cost, pitru paksha pind daan booking, pind daan kaise karein, gaya me pind daan, pind daan kab karna chahiye",
    h1Tag: "Pind Daan Services at Gaya, Haridwar & Sacred Places",
  },
  serviceTarpan: {
    metaTitle: "Tarpan Vidhi & Pandit Booking for Pitru Shanti | Moksha Voyage",
    metaDescription: "Learn tarpan vidhi and book an experienced pandit for pitru tarpan with complete samagri. Moksha Voyage helps you step by step.",
    metaKeywords: "tarpan vidhi, tarpan for pitru, tarpan kab karna chahiye, tarpan pandit booking, tarpan kaise kare, pitru tarpan",
    h1Tag: "Tarpan: Meaning, Vidhi & Pandit Booking",
  },
  serviceShradh: {
    metaTitle: "Shradh Ceremony Arrangements & Pandit Booking | Moksha Voyage",
    metaDescription: "Complete shradh coordination: pandit, samagri, brahmin bhoj and venue as per your customs. Pitru Paksha and annual shradh. Call now.",
    metaKeywords: "shradh pandit booking, shradh ceremony arrangements, pitru paksha shradh, shradh vidhi, shradh samagri, shradh kaise kare, shradh ki tithi, varshik shradh",
    h1Tag: "Shradh Ceremony Arrangements as per Tradition",
  },
  serviceTerahviBarsi: {
    metaTitle: "Terahvi (13th Day) & Barsi Ceremony Arrangements | Moksha Voyage",
    metaDescription: "Pandit, samagri, brahmin bhoj and venue for terahvi and barsi. Moksha Sankalp Sewa covers the complete 13-day ritual journey.",
    metaKeywords:
      "terahvi ceremony arrangements, 13th day ceremony after death, terahvi pandit, terahvi vidhi, barsi ceremony, pagri rasam, terahvi kya hota hai, terahvi kitne din baad, 13 din ke rituals, barsi kaise manate hain",
    h1Tag: "Terahvi (13th Day) & Barsi Ceremony Arrangements",
  },
  serviceBrahminBhojCatering: {
    metaTitle: "Brahmin Bhoj & Sattvik Catering for Terahvi | Moksha Voyage",
    metaDescription: "Pure sattvik brahmin bhoj and catering for terahvi, shradh and barsi in Ghaziabad & NCR. Hygienic, timely and as per tradition.",
    metaKeywords: "brahmin bhoj arrangement, sattvik catering for terahvi, terahvi bhoj, brahmin bhoj near me, brahmin bhoj kaise karein, terahvi bhoj menu",
    h1Tag: "Brahmin Bhoj & Sattvik Catering for Terahvi and Shradh",
  },
  serviceDocumentationLegalAssistance: {
    metaTitle: "Documents Required for Cremation & Body Transport | Moksha Voyage",
    metaDescription: `Checklist of documents for cremation, body transport and repatriation. We help with death certificate and permissions. Call ${PHONE}.`,
    metaKeywords:
      "documents required for cremation, death certificate process ghaziabad, cremation permission documents, noc for body transport, hospital death documents, death certificate kaise banwaye, cremation ke liye kaun se documents chahiye",
    h1Tag: "Documents Required for Cremation & Death Certificate Help",
  },
  international: {
    metaTitle: "UK to India Body Repatriation Services | Moksha Voyage",
    metaDescription: "End-to-end UK to India repatriation: documents, embalming, coffin, airline cargo, India arrival and Hindu last rites. 24x7 UK & India support.",
    metaKeywords:
      "uk to india body repatriation, dead body repatriation uk to india, mortal remains transport uk to india, repatriation of body from london to india, funeral director uk india, hindu repatriation, uk se india shav bhejna, london se india body kaise bhejein",
    h1Tag: "UK to India Body & Ashes Repatriation with Hindu Last Rites",
  },
  preBooking: {
    metaTitle: "Funeral Pre-Planning & Advance Booking in India | Moksha Voyage",
    metaDescription: "Record your final wishes and plan antim sanskar in advance. Give your family peace of mind with a clear plan. Know more.",
    metaKeywords:
      "funeral pre-planning india, antim sanskar advance booking, funeral plan india, record last wishes, pre-paid funeral plan india, apne antim sanskar ki planning, pehle se booking",
    h1Tag: "Plan Your Final Journey in Advance",
  },
  serviceLiveStreamingMemorial: {
    metaTitle: "Funeral Live Streaming for NRI Families | Moksha Voyage",
    metaDescription: "Join antim sanskar and terahvi live from anywhere in the world. Private and secure live stream with memorial video. Moksha Voyage.",
    metaKeywords: "live streaming of funeral india, funeral live stream for nris, online antim sanskar, memorial video tribute, antim sanskar live dekhein, videsh me rehne wale parivaar",
    h1Tag: "Live Streaming of Last Rites for Families Abroad",
  },
  resources: {
    metaTitle: "Antim Sanskar, Rituals & Repatriation Guides | Moksha Voyage",
    metaDescription: "Simple guides on Hindu last rites, terahvi, asthi visarjan, documents and UK to India repatriation. Clear answers from the Moksha Voyage team.",
    metaKeywords: "antim sanskar guide, funeral rituals guide hindu, death ke baad kya karein, terahvi guide, antim sanskar ki jaankari",
    h1Tag: "Guides on Antim Sanskar, Rituals & Repatriation",
  },
};

/** The fields the strategy sets, in the order they are applied */
export const STRATEGY_FIELDS = ["metaTitle", "metaDescription", "metaKeywords", "h1Tag"] as const;

/**
 * The Home page's schema (JSON-LD): a FuneralHome of Namo Gange Wellness Pvt. Ltd. with its address, 24x7 hours and the
 * places it serves. No "sameAs" list: the social links are added in Pages & CMS once the real profile addresses
 * exist (a bare "https://facebook.com" says nothing about this business).
 */
export const HOME_SCHEMA = JSON.stringify(
  {
    "@context": "https://schema.org",
    "@type": "FuneralHome",
    "@id": "https://mokshavoyage.in/#funeralhome",
    name: "Moksha Voyage",
    description: SEO_STRATEGY.home.metaDescription,
    url: "https://mokshavoyage.in/",
    image: "https://res.cloudinary.com/dsqgioprw/image/upload/v1794222057/moksha-voyage/branding/moksha-voyage-horizontal-logo.png",
    telephone: "+91-9220147229",
    email: "info@mokshavoyage.in",
    parentOrganization: { "@type": "Organization", name: "Namo Gange Wellness Pvt. Ltd." },
    address: {
      "@type": "PostalAddress",
      streetAddress: "Plot No. 12/29, Site II Industrial Area, Mohan Nagar",
      addressLocality: "Ghaziabad",
      addressRegion: "Uttar Pradesh",
      postalCode: "201007",
      addressCountry: "IN",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "00:00",
      closes: "23:59",
    },
    areaServed: ["Ghaziabad", "Noida", "Greater Noida", "Delhi NCR", "London"],
  },
  null,
  2
);

/**
 * More Hindi / Hinglish keywords (section 7 of the strategy), each added to the ONE page its topic belongs to, only where
 * the page's own list does not already have it (so no keyword is targeted by two pages).
 */
const EXTRA_KEYWORDS: Record<string, string> = {
  serviceCremationAntimSanskar: "antim sanskar kaise kare, antim sanskar vidhi, antim sanskar samagri list, antim sanskar ke niyam, antyesti sanskar",
  serviceTransportationAndRepatriation: "shav vahan, mukti rath",
  serviceTerahviBarsi: "terahvi kitne din baad hoti hai, terahvi ki vidhi, barsi ki vidhi, pagdi rasm",
  serviceShradh: "shradh kab karna chahiye",
  serviceAsthiVisarjan: "garhmukteshwar asthi visarjan, haridwar asthi visarjan cost",
  servicePanditPurohitSupport: "terahvi ke liye pandit ji, garud puran path pandit, pind daan pandit",
  serviceDocumentationLegalAssistance: "cremation certificate, shamshan ghat parchi, nagar nigam death certificate",
};
for (const [key, extra] of Object.entries(EXTRA_KEYWORDS)) {
  const have = new Set(SEO_STRATEGY[key].metaKeywords.split(",").map((k) => k.trim().toLowerCase()));
  const add = extra.split(",").map((k) => k.trim()).filter((k) => k && !have.has(k.toLowerCase()));
  if (add.length) SEO_STRATEGY[key].metaKeywords += `, ${add.join(", ")}`;
}

/** The questions and answers of the strategy's "ready-to-use Q&A" (section 9), on the page each one belongs to. Text as written there. */
export interface QuickAnswer {
  question: string;
  answer: string;
}

export const QUICK_ANSWERS: Record<string, QuickAnswer[]> = {
  serviceTerahviBarsi: [
    {
      question: "Terahvi kitne din baad hoti hai?",
      answer:
        "Terahvi mrityu ke 13ve din ki jaati hai. Ye antim sanskar ke baad ka aakhri bada ritual hai, jisme pandit ji ke saath puja, brahmin bhoj aur shanti path hota hai. Kuch parivaar apni parampara ke hisaab se din aage peeche karte hain, isliye pandit ji se tithi confirm kar lein.",
    },
  ],
  serviceAsthiVisarjan: [
    {
      question: "Asthi visarjan kab karna chahiye?",
      answer:
        "Aam taur par asthi visarjan antim sanskar ke baad 3 din se 13 din ke beech ya terahvi se pehle kiya jata hai, par parivaar ki parampara aur pandit ji ki salah ke hisaab se alag ho sakta hai. Garhmukteshwar aur Haridwar Delhi NCR ke paas ke pramukh sthan hain.",
    },
  ],
  serviceMortuaryPreservation: [
    {
      question: "Dead body freezer box kab lena chahiye?",
      answer:
        "Agar antim sanskar me der hone wali hai, jaise rishtedaar bahar se aa rahe ho ya raat ho gayi ho, to freezer box lena chahiye. Isse sharir surakshit rehta hai. Ghaziabad me Moksha Voyage ghar ya hall par freezer box pahunchata hai.",
    },
  ],
  serviceCremationAntimSanskar: [
    {
      question: "Ghaziabad me antim sanskar ke liye kya karna hota hai?",
      answer: `Pehle death certificate/hospital ki parchi lein, phir hearse, pandit, samagri aur shamshan ghat (jaise Hindon ghat) tay karein. Moksha Voyage ye sab ek hi phone call par 24x7 arrange karta hai: ${PHONE}.`,
    },
  ],
  serviceDocumentationLegalAssistance: [
    {
      question: "Cremation ke liye kaun se documents chahiye?",
      answer:
        "Aam taur par death certificate ya hospital ka death summary, mritak ka ID proof aur parivaar ke kisi sadasya ka ID chahiye. Nagar nigam / ghat ke hisaab se thoda alag ho sakta hai.",
    },
  ],
  international: [
    {
      question: "UK se India body bhejne me kaun se documents lagte hain?",
      answer:
        "Aam taur par death certificate, passport, embalming certificate, airline ke cargo forms aur consulate ki anumati chahiye hoti hai. Exact list case aur airline ke hisaab se badal sakti hai, isliye shuru me hi team se baat karein.",
    },
    {
      question: "How can ashes be sent from the UK to India?",
      answer:
        "Ashes are usually sent as air cargo or carried by a family member with the cremation certificate and the airline's permission. Rules vary by airline, so confirm with the airline and your funeral director before travelling.",
    },
  ],
};

/** The answer of the Our Services FAQ "What is the difference between Samman, Shraddha and Moksha Sankalp Sewa?" (section 9) */
export const SERVICES_FAQ_SEWA = {
  question: "What is the difference between Samman, Shraddha and Moksha Sankalp Sewa?",
  answer:
    "**Samman Sewa** covers the cremation day. **Shraddha Sewa** adds asthi sanchayan and visarjan.\n**Moksha Sankalp Sewa** covers the complete 13-day ritual journey, including brahmin bhoj and optional Haridwar visarjan.",
};

/**
 * A page's schema (JSON-LD): its Service (provided by the FuneralHome of the Home page) and its BreadcrumbList.
 * The page's FAQPage is written by the website from the page's questions themselves (components/seo/QuickAnswers), so
 * it always matches what the page shows.
 */
export function pageSchema(path: string, name: string, description: string, withService = true, areaServed?: string[]): string {
  const url = `https://mokshavoyage.in${path === "/" ? "/" : path}`;
  const graph: Record<string, unknown>[] = [];
  if (withService) {
    graph.push({
      "@type": "Service",
      "@id": `${url}#service`,
      name,
      serviceType: name,
      description,
      url,
      provider: { "@type": "FuneralHome", "@id": "https://mokshavoyage.in/#funeralhome", name: "Moksha Voyage" },
      areaServed: areaServed?.length ? areaServed : ["Ghaziabad", "Noida", "Greater Noida", "Delhi NCR"],
    });
  }
  graph.push({
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://mokshavoyage.in/" },
      { "@type": "ListItem", position: 2, name, item: url },
    ],
  });
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2);
}
