/**
 * The shape of one blog article as it is written in code (the starting content of Pages & CMS → Blog Detail), shared by
 * the article files in this folder. blogDetail.ts turns each into the text fields the admin edits.
 *
 *   steps    [heading, text] per section. A section's text may have several lines: a line starting with "- " is a bullet,
 *            one starting with "1. " / "2. " … a numbered step, any other line a paragraph.
 *   table    "a | b | c" per row; the first row is the header
 *   faqs     [question, answer] (4 to 6 per article: the "People also ask" questions)
 */
export interface BlogDetailSeed {
  slug: string;
  category: string;
  title: string;
  subtitle: string;
  readTime?: string;
  imageAlt: string;
  intro: string;
  steps: Array<[title: string, text: string]>;
  checklistTitle: string;
  checklist: string[];
  note: string;
  chatText: string;
  services: Array<[title: string, href: string]>;
  /** The other articles shown under "Continue Reading" (slugs) */
  related: string[];
  /** The article's own title and description in search results (the keyword strategy: title 50-60, description 140-155 characters) */
  metaTitle?: string;
  metaDescription?: string;
  /** "Short answer": 2-3 lines straight under the title (what search and AI answer engines quote) */
  shortAnswer?: string;
  author?: string;
  reviewedBy?: string;
  tableTitle?: string;
  table?: string[];
  faqs?: Array<[question: string, answer: string]>;
  /** The photo to reuse (an existing article's slug) until the article has its own */
  photoOf?: string;
}

/** The services the articles link to (title, address) */
export const LINKS = {
  planning: ["Advance Planning", "/services/pre-planning-assistance"],
  funeral: ["Funeral Arrangements", "/services/cremation-antim-sanskar"],
  ritual: ["Ritual Coordination", "/services/religious-rituals-ceremonies"],
  domestic: ["Domestic Arrangements", "/services/transportation-and-repatriation"],
  family: ["Family Support & Guidance", "/services/family-assistance-coordination"],
  execution: ["Service Planning & Execution", "/services"],
  international: ["International Repatriation", "/services/international-repatriation"],
  documents: ["Documentation Support", "/services/documentation-legal-assistance"],
  airport: ["Airport & Arrival Coordination", "/international"],
  freezer: ["Freezer Box on Rent", "/services/freezer-box-on-rent"],
  hearse: ["Hearse Van & Shav Vahan", "/services/hearse-van-shav-vahan"],
  samagri: ["Antim Sanskar Samagri", "/services/antim-sanskar-samagri"],
  pandit: ["Pandit for Last Rites", "/services/pandit-purohit-support"],
  asthi: ["Asthi Visarjan", "/services/asthi-visarjan"],
  pind: ["Pind Daan", "/services/pind-daan"],
  tarpan: ["Tarpan", "/services/tarpan"],
  shradh: ["Shradh", "/services/shradh"],
  terahvi: ["Terahvi & Barsi", "/services/terahvi-barsi"],
  bhoj: ["Brahmin Bhoj & Catering", "/services/brahmin-bhoj-catering"],
  stream: ["Live Streaming & Memorial", "/services/live-streaming-memorial"],
  costGuide: ["Cost Guide", "/cost-guide"],
  ashesUk: ["Ashes UK to India", "/international/ashes-repatriation-uk-to-india"],
  ukCost: ["UK to India Repatriation Cost", "/international/uk-to-india-repatriation-cost"],
  ukDocs: ["UK to India Documents", "/international/uk-to-india-repatriation-documents"],
  ukDirector: ["Hindu Funeral Director UK", "/international/hindu-funeral-director-uk"],
  indiaToUk: ["India to UK Repatriation", "/international/india-to-uk-repatriation"],
  ghaziabad: ["Funeral Services Ghaziabad", "/funeral-services-ghaziabad"],
  hindon: ["Hindon Ghat, Ghaziabad", "/cremation-ground/hindon-ghat-ghaziabad"],
  garh: ["Garhmukteshwar", "/cremation-ground/garhmukteshwar"],
} satisfies Record<string, [string, string]>;

export const AUTHOR = "Ananya Sharma, Senior Care Editor — Moksha Voyage";
export const NOTE_GENERAL = "General guidance only. Rules, rates and timings differ by hospital, ghat, airline and family tradition: confirm with the Moksha Voyage team on +91 9220147229 before you decide.";
export const UPDATED = "Nov 2026";
