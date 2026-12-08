import { link, page, PageDef, req, section, text } from "../../sitePages.fields";
import { pageSchema } from "../../seoStrategy";
import { AREA_PAGES } from "./areas";
import { GHAT_PAGES } from "./ghats";
import { SERVICE_PAGES } from "./services";
import { UK_PAGES } from "./uk";
import { HINDI_PAGES } from "./hindi";
import { LABELS, PHONE, type LandingSeed } from "./types";

/** Every new page of the keyword strategy (section 5), in the order Pages & CMS lists them */
export const LANDING_SEEDS: LandingSeed[] = [...AREA_PAGES, ...GHAT_PAGES, ...SERVICE_PAGES, ...UK_PAGES, ...HINDI_PAGES];
export const LANDING_KEYS = new Set(LANDING_SEEDS.map((s) => s.key));

/** When the content was last checked ("Last updated: Nov 2026" on every page) */
export const LANDING_UPDATED = "Nov 2026";
const CALL_HREF = "tel:+919220147229";

const qaItems = (s: LandingSeed) => s.faqs.map(([question, answer]) => ({ question, answer }));

/** A landing page's sections in the shape the admin edits (Page Top, Sections, Table, Address & Timing, FAQs, Related, Call to Action) */
export const landingSections = (s: LandingSeed): PageDef["sections"] => {
  const l = LABELS[s.lang];
  const sections: PageDef["sections"] = {
    hero: section({
      name: "Page Top",
      fields: {
        eyebrow: text(120),
        title: req(160),
        intro: text(1000),
        shortAnswerLabel: text(40),
        shortAnswer: text(800),
        updatedLabel: text(40),
        updated: text(40),
        callLabel: text(60),
        callHref: link(),
        enquiryLabel: text(60),
        enquiryHref: link(),
      },
      defaults: {
        eyebrow: s.eyebrow,
        title: s.seo.h1Tag,
        intro: s.intro,
        shortAnswerLabel: l.shortAnswerLabel,
        shortAnswer: s.shortAnswer,
        updatedLabel: l.updatedLabel,
        updated: LANDING_UPDATED,
        callLabel: l.callLabel,
        callHref: CALL_HREF,
        enquiryLabel: l.enquiryLabel,
        enquiryHref: "/contact-us",
      },
    }),
    content: section({
      name: "Sections",
      fields: { title: text(120) },
      items: {
        label: "Sections",
        addLabel: "Add Section",
        max: 14,
        // text: one paragraph per line; "- " starts a bullet, "1. " a numbered step
        fields: { title: req(160), text: text(3000) },
      },
      defaults: { title: l.contentTitle, items: s.sections.map(([title, body]) => ({ title, text: body })) },
    }),
    table: section({
      name: "Table",
      // one row per line, columns separated by " | ", the first row is the header; leave empty for no table
      fields: { title: text(120), table: text(3000) },
      defaults: { title: s.tableTitle ?? "", table: (s.table ?? []).join("\n") },
    }),
  };
  if (s.place) {
    sections.place = section({
      name: "Address & Timing",
      // Fill in the address and timing once the team has checked them; until then the page says they are confirmed on call
      fields: { title: text(100), addressLabel: text(40), address: text(300), timingLabel: text(40), timing: text(200), verifiedLabel: text(40), verifiedOn: text(40), pendingText: text(300) },
      defaults: { title: l.placeTitle, addressLabel: l.addressLabel, address: "", timingLabel: l.timingLabel, timing: "", verifiedLabel: l.verifiedLabel, verifiedOn: "", pendingText: l.pendingText },
    });
  }
  sections.quickAnswers = section({
    name: "FAQs",
    fields: { title: text(80) },
    items: { label: "Questions & Answers", addLabel: "Add Question", max: 8, fields: { question: req(200), answer: req(1200) } },
    defaults: { title: l.faqTitle, items: qaItems(s) },
  });
  sections.related = section({
    name: "Related Pages",
    fields: { title: text(80) },
    items: { label: "Links", addLabel: "Add Link", max: 10, fields: { title: req(120), href: link() } },
    defaults: { title: l.relatedTitle, items: s.related.map(([title, href]) => ({ title, href })) },
  });
  sections.cta = section({
    name: "Call to Action",
    fields: { title: text(100), text: text(300), callLabel: text(60), callHref: link(), enquiryLabel: text(60), enquiryHref: link() },
    defaults: { title: l.ctaTitle, text: l.ctaText, callLabel: l.callLabel, callHref: CALL_HREF, enquiryLabel: l.enquiryLabel, enquiryHref: "/contact-us" },
  });
  return sections;
};

export const landingPage = (s: LandingSeed): PageDef =>
  page({
    key: s.key,
    title: s.title,
    path: s.path,
    seo: { ...s.seo, breadcrumbName: s.title, schemaMarkup: pageSchema(s.path, s.seo.h1Tag, s.seo.metaDescription, true, s.areaServed) },
    sections: landingSections(s),
  });

export const landingPages: PageDef[] = LANDING_SEEDS.map(landingPage);
export { PHONE };
