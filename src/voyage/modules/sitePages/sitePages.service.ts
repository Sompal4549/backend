import { getSiteOrigin } from "../../config/seoSite";
import { SitePage } from "../../models/sitePages/SitePage.model";
import { ApiError } from "../../utils/ApiError";
import { withCleanSchema } from "../../utils/schemaMarkup";
import { defaultHome2Seo } from "../home2/home2.defaults";
import { PageDef, SectionDef, sectionDefaults, sectionMeta } from "./sitePages.fields";
import { SITE_PAGES, SITE_PAGE_KEYS, getPageDef } from "./sitePages.registry";

// ─── Starting content ────────────────────────────────────────────────────────

const defaultSections = (def: PageDef) =>
  Object.fromEntries(Object.entries(def.sections).map(([key, section]) => [key, sectionDefaults(section)]));

/**
 * A page's starting SEO: the same fields as the Home page's, empty, with the page's own values on top. Never
 * the Home page's values: its canonical, share card and keywords would make every page point at the home page
 * (the website fills an empty canonical / share card from the page's own address and content, see lib/seo.ts).
 */
const BLANK_SEO = Object.fromEntries(
  Object.entries(defaultHome2Seo).map(([field, value]) => [field, typeof value === "boolean" ? true : ""]),
) as Record<keyof typeof defaultHome2Seo, string | boolean>;

export const defaultSeo = (def: PageDef) => ({ ...BLANK_SEO, ...def.seo });

// ─── Page (sections + SEO + publish) ─────────────────────────────────────────

const mergeSectionWithDefaults = (defaultSec: Record<string, any>, currentSec: any): Record<string, any> => {
  if (!currentSec || typeof currentSec !== "object") return defaultSec;
  const merged: Record<string, any> = { ...defaultSec };
  for (const [propKey, propVal] of Object.entries(currentSec)) {
    if (propVal !== "" && propVal !== null && propVal !== undefined) {
      if (Array.isArray(propVal)) {
        merged[propKey] = propVal.length > 0 ? propVal : (defaultSec[propKey] ?? propVal);
      } else if (typeof propVal === "object" && typeof defaultSec[propKey] === "object" && !Array.isArray(defaultSec[propKey])) {
        merged[propKey] = mergeSectionWithDefaults(defaultSec[propKey], propVal);
      } else {
        merged[propKey] = propVal;
      }
    }
  }
  return merged;
};

const getOrCreatePage = async (def: PageDef) => {
  const existing = await SitePage.findOne({ key: def.key });
  if (existing) return existing;
  return SitePage.create({ key: def.key, sections: defaultSections(def), seo: defaultSeo(def) });
};

type Content = Record<string, unknown>;

const pick = (source: Content, keys: string[]): Content =>
  Object.fromEntries(keys.filter((key) => source[key] !== undefined).map((key) => [key, source[key]]));

/**
 * A stored section in its definition's current shape: every field added since it was saved (e.g. a
 * new alt text) filled from its defaults, and fields or a list the definition no longer has left out.
 * List items get the new fields of the default item with the same title, so a reordered or edited
 * list never takes another item's values. Saved values, even empty ones, are kept as they are.
 */
const withNewFields = (def: SectionDef, stored: Content | undefined, defaults: Content): Content => {
  if (!stored) return defaults;
  const section: Content = pick({ ...defaults, ...stored }, ["isActive", ...Object.keys(def.fields)]);
  if (def.items) {
    const fields = Object.keys(def.items.fields);
    const matchKey = fields.find((key) => def.items!.fields[key].required) ?? fields[0];
    const defaultItems = (defaults.items ?? []) as Content[];
    const items = Array.isArray(stored.items) ? (stored.items as Content[]) : defaultItems;
    section.items = items.map((item) => {
      const missing = fields.filter((key) => item[key] === undefined || item[key] === "");
      const match = missing.length ? defaultItems.find((d) => d[matchKey] === item[matchKey]) : undefined;
      return pick(match ? { ...Object.fromEntries(missing.map((key) => [key, match[key]])), ...item } : item, fields);
    });
  }
  return mergeSectionWithDefaults(defaults as Record<string, any>, section);
};

const resolvePageAlias = (pageKey: string) =>
  pageKey === "mediaSocial" ? "mediaSocialReels" : pageKey;

/** The stored page, with any section or field added to the definition since it was saved filled from its defaults */
export const getPage = async (pageKey: string) => {
  const def = getPageDef(resolvePageAlias(pageKey));
  const page = (await getOrCreatePage(def)).toObject();
  const defaults = defaultSections(def);
  const sections = Object.fromEntries(
    Object.entries(def.sections).map(([key, section]) => [key, withNewFields(section, page.sections?.[key], defaults[key])]),
  );
  return { ...page, sections };
};

/** Admin editor: the page plus the section metadata its forms are drawn from */
export const getAdminPage = async (pageKey: string) => {
  const def = getPageDef(pageKey);
  return {
    ...(await getPage(pageKey)),
    definition: {
      key: def.key,
      title: def.title,
      path: def.path,
      sections: Object.entries(def.sections).map(([key, section]) => sectionMeta(key, section)),
    },
  };
};

/** Pages & CMS list: one summary row per page */
export const listPages = async () => {
  // The database lists each page's switched-off section keys itself, so the pages' full content (every page's
  // sections) never has to travel to the server just to be counted
  const stored = await SitePage.aggregate<{ key: string; seo?: unknown; publish?: unknown; updatedAt?: Date; inactive: string[] }>([
    { $match: { key: { $in: SITE_PAGE_KEYS } } },
    {
      $project: {
        key: 1,
        seo: 1,
        publish: 1,
        updatedAt: 1,
        inactive: {
          $map: {
            input: { $filter: { input: { $objectToArray: { $ifNull: ["$sections", {}] } }, cond: { $eq: ["$$this.v.isActive", false] } } },
            in: "$$this.k",
          },
        },
      },
    },
  ]);
  const byKey = new Map(stored.map((p) => [p.key, p]));
  return SITE_PAGES.map((def) => {
    const page = byKey.get(def.key);
    const inactive = new Set(page?.inactive ?? []);
    return {
      key: def.key,
      title: def.title,
      path: def.path,
      seo: page?.seo ?? defaultSeo(def),
      publish: page?.publish ?? null,
      updatedAt: page?.updatedAt ?? null,
      sectionCount: Object.keys(def.sections).length,
      activeSectionCount: Object.keys(def.sections).filter((key) => !inactive.has(key)).length,
    };
  });
};

const setFields = async (def: PageDef, prefix: string, data: Record<string, unknown>, updatedBy?: string) => {
  await getOrCreatePage(def);
  const $set: Record<string, unknown> = { updatedBy };
  for (const [field, value] of Object.entries(data)) $set[`${prefix}.${field}`] = value;
  const page = await SitePage.findOneAndUpdate({ key: def.key }, { $set }, { returnDocument: "after", runValidators: true });
  return page!.toObject();
};

export const updateSection = async (pageKey: string, section: string, data: Record<string, unknown>, updatedBy?: string) => {
  const def = getPageDef(pageKey);
  if (!def.sections[section]) throw ApiError.notFound("Section not found.");
  // A section never saved before starts from its defaults, so a partial save keeps the rest
  const current = (await getPage(pageKey)).sections[section];
  const merged = { ...current, ...data };
  return (await setFields(def, "sections", { [section]: merged }, updatedBy)).sections[section];
};

export const updateSeo = async (pageKey: string, data: Record<string, unknown>, updatedBy?: string) =>
  (await setFields(getPageDef(pageKey), "seo", withCleanSchema(data), updatedBy)).seo;

export const updatePublish = async (pageKey: string, data: Record<string, unknown>, updatedBy?: string) =>
  (await setFields(getPageDef(pageKey), "publish", data, updatedBy)).publish;

/** The website's own content, for "Sync / Reset Website Data" (nothing is saved) */
export const getDefaults = (pageKey: string) => {
  const def = getPageDef(pageKey);
  return { sections: defaultSections(def), seo: defaultSeo(def) };
};

/** Addresses of the retired .com domain, written with a scheme (e-mail addresses are not touched). */
const OLD_DOMAIN = /https?:\/\/(?:www\.)?mokshavoyage\.com/gi;
const SEO_ADDRESS_FIELDS = ["canonicalUrl", "canonicalTag", "openGraphTags", "ogImage", "twitterImage", "schemaMarkup"];

/**
 * The website's SEO with every address of the old .com domain turned into the website's own address. A canonical,
 * share link or schema that names another domain tells Google the page lives somewhere else, whatever was saved.
 */
export const withOwnAddresses = (seo: unknown, origin = getSiteOrigin()): unknown => {
  if (!seo || typeof seo !== "object") return seo;
  const clean: Record<string, unknown> = { ...(seo as Record<string, unknown>) };
  for (const field of SEO_ADDRESS_FIELDS) {
    if (typeof clean[field] === "string") clean[field] = (clean[field] as string).replace(OLD_DOMAIN, origin);
  }
  return clean;
};

/** Everything the website needs for one page in one request. Hidden sections come back as null. */
export const getPublicPage = async (pageKey: string) => {
  const page = await getPage(pageKey);
  const result: Record<string, unknown> = { seo: withOwnAddresses(page.seo), updatedAt: page.updatedAt };
  for (const [key, section] of Object.entries(page.sections as Record<string, Record<string, unknown>>)) {
    result[key] = section?.isActive === false ? null : section;
  }
  return result;
};

// ─── Seed ────────────────────────────────────────────────────────────────────

/** Loads the website content. Without `reset` an existing page is kept as it is. */
export const seedSitePages = async ({ reset = false, only }: { reset?: boolean; only?: string[] } = {}) => {
  const result: Record<string, "created" | "kept" | "reset"> = {};
  for (const def of SITE_PAGES) {
    if (only?.length && !only.includes(def.key)) continue;
    const exists = await SitePage.exists({ key: def.key });
    if (exists && !reset) {
      result[def.key] = "kept";
      continue;
    }
    if (exists) await SitePage.deleteOne({ key: def.key });
    await SitePage.create({ key: def.key, sections: defaultSections(def), seo: defaultSeo(def) });
    result[def.key] = exists ? "reset" : "created";
  }
  return result;
};
