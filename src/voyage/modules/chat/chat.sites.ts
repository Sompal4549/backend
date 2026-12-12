/*
 * The website Shilpa Sharma reads and answers from. Shilpa Sharma's manual (v2.0, "Website"): website answers only from approved
 * addresses — the company's own site, ensis.in (CHATBOT_APPROVED_SITES can
 * list others, comma-separated). A staging, local or any other copy of the site is never read: the live site is read
 * instead.
 */

const OFFICIAL_SITE = "https://ensis.in";

/* Words Deepgram (nova-3 "keyterm") is told to listen for: without them "Ensis" was written "NCS" (8 Dec 2026: "Tell me
   about Ensis" became National Career Service). */
export const STT_KEYTERMS = [
  "Ensis", "एन्सिस", "Shilpa", "शिल्पा", "Shilpa Sharma", "शिल्पा शर्मा", "Design House", "Ghaziabad", "गाज़ियाबाद", "Mohan Nagar",
  "Panchkarma", "Panchakarma", "पंचकर्म", "Shirodhara", "शिरोधारा", "Droni", "द्रोणी", "Abhyanga", "Swedana", "Nasya", "Basti", "Kati Basti", "Uruli",
  "Ayurvedic", "आयुर्वेदिक", "steam chamber", "massage table", "spa furniture", "turnkey", "clinic setup", "quotation", "wellness",
];

const APPROVED_SITES = (process.env.CHATBOT_APPROVED_SITES || "ensis.in")
  .split(",")
  .map((site) =>
    site
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .replace(/[/:].*$/, "")
  )
  .filter(Boolean);

/** An address on one of the approved sites (https only) */
export const isApprovedSite = (url: string) => {
  try {
    const { protocol, hostname } = new URL(url);
    const host = hostname.toLowerCase().replace(/^www\./, "");
    return protocol === "https:" && APPROVED_SITES.some((site) => host === site || host.endsWith(`.${site}`));
  } catch {
    return false;
  }
};

/** The website to read: CHATBOT_SITE_URL, the live site's or the frontend's address — the first that is approved */
export const siteUrl = () =>
  [process.env.CHATBOT_SITE_URL, process.env.LIVE_SITE_URL, process.env.FRONTEND_URL]
    .map((url) => String(url || "").trim().replace(/\/+$/, ""))
    .find((url) => url && isApprovedSite(url)) || OFFICIAL_SITE;
