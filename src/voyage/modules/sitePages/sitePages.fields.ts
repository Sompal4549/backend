import { z } from "zod";

/**
 * Page definitions are written once with these helpers and give three things from the same spec:
 * the Zod schema every save is checked against, the starting content (seed / "Reset to Website
 * Content"), and the section metadata the admin's Pages & CMS editor renders its forms from.
 *
 * Every section has the same shape the admin's generic section editor already understands:
 * scalar text fields, an isActive switch and at most one flat `items` list. Text keeps the
 * website's "\n" line breaks; images are plain URLs or /images/... paths in the website's
 * /public folder.
 */

export interface FieldSpec {
  max: number;
  /** Dropdown values (the field must be one of them) */
  options?: readonly string[];
  /** Cannot be left empty */
  required?: boolean;
  /** Edited with the admin rich text editor (HTML: bold, italic, underline, links); `max` counts the visible text */
  rich?: boolean;
}

/** Plain text, up to `max` characters */
export const text = (max = 300): FieldSpec => ({ max });
/** Text that must be filled in */
export const req = (max = 300): FieldSpec => ({ max, required: true });
/** Formatted text (HTML from the admin rich text editor), up to `max` visible characters */
export const rich = (max = 600): FieldSpec => ({ max, rich: true });
/** Image URL or /images/... path */
export const image = (required = false): FieldSpec => ({ max: 1000, ...(required ? { required: true } : {}) });
/** Link: a site path (/contact-us, #faqs), tel:, mailto: or a full URL */
export const link = (): FieldSpec => ({ max: 500 });
/** One of a fixed set of values */
export const oneOf = (options: readonly string[]): FieldSpec => ({ max: 60, options });

export type Fields = Record<string, FieldSpec>;
type Content = Record<string, string>;
/** A section's starting content: its text fields, plus its list when it has one */
type SectionContent = { [field: string]: string | Content[] | undefined; items?: Content[] };

export interface ItemsSpec {
  /** Heading above the list in the admin, e.g. "Service Cards" */
  label: string;
  /** Add button text, e.g. "Add Card" */
  addLabel: string;
  fields: Fields;
  /** The design has a slot per item (positioned artwork): items can be edited, not added */
  fixed?: boolean;
  /** Most items allowed (fixed lists: always the starting count) */
  max?: number;
  /** Fewest items allowed (e.g. the design has that many slots to fill) */
  min?: number;
}

export interface SectionDef {
  /** Section name in the admin, in website order */
  name: string;
  fields: Fields;
  items?: ItemsSpec;
  defaults: SectionContent;
}

export interface PageDef {
  key: string;
  /** Pages & CMS title */
  title: string;
  /** Website path */
  path: string;
  sections: Record<string, SectionDef>;
  /** The page's starting SEO (seed / "Reset"); the Home page's canonical, Open Graph and schema are never copied over */
  seo: Partial<
    Record<
      | "metaTitle"
      | "metaDescription"
      | "metaKeywords"
      | "h1Tag"
      | "breadcrumbName"
      | "canonicalUrl"
      | "canonicalTag"
      | "ogTitle"
      | "ogDescription"
      | "ogImage"
      | "ogImageAlt"
      | "twitterCard"
      | "twitterTitle"
      | "twitterDescription"
      | "twitterImage"
      | "openGraphTags"
      | "schemaMarkup",
      string
    >
  >;
}

export const section = (def: SectionDef): SectionDef => def;
export const page = (def: PageDef): PageDef => def;

/**
 * A list whose icons are drawn in the website's code: each item also gets an optional uploaded icon (`iconImage`,
 * Cloudinary) with its alt text (`iconAlt`). Empty `iconImage` keeps the drawn icon, so the design is unchanged
 * until an admin uploads one. `altOf` gives each item's starting alt text.
 */
export const withIconUploads = (def: SectionDef, altOf: (item: Content) => string): SectionDef => {
  if (!def.items) return def;
  return {
    ...def,
    items: { ...def.items, fields: { ...def.items.fields, iconImage: image(), iconAlt: text(150) } },
    defaults: {
      ...def.defaults,
      items: def.defaults.items?.map((item) => ({ ...item, iconImage: item.iconImage ?? "", iconAlt: item.iconAlt ?? altOf(item) })),
    },
  };
};

/** "Family Centric\nApproach" → "Family Centric Approach" */
export const oneLine = (value = "") => value.replace(/\s*\n\s*/g, " ").trim();

// ─── Zod ─────────────────────────────────────────────────────────────────────

const zField = (spec: FieldSpec) => {
  if (spec.options) {
    const map = new Map(spec.options.map((o) => [o.toLowerCase(), o]));
    const base = z
      .string()
      .trim()
      .refine(
        (val) => !val || map.has(val.toLowerCase()),
        { message: "Invalid option: please select one of the allowed options" }
      )
      .transform((val) => (val ? map.get(val.toLowerCase()) || val.toLowerCase() : ""));
    return spec.required ? base.refine((v) => v !== "", "is required") : base;
  }
  if (spec.rich) {
    const visible = (html: string) => html.replace(/<[^>]*>/g, "").replace(/&[a-z0-9#]+;/gi, " ").length;
    return z
      .string()
      .trim()
      .max(spec.max * 10)
      .refine((html) => visible(html) <= spec.max, `must be at most ${spec.max} characters`);
  }
  const base = z.string().trim().max(spec.max);
  return spec.required ? base.min(1, "is required") : base.optional().default("");
};

const zFields = (fields: Fields) =>
  Object.fromEntries(Object.entries(fields).map(([key, spec]) => [key, zField(spec)]));

const itemsMax = (def: SectionDef) =>
  def.items?.fixed ? (def.defaults.items?.length ?? 0) : (def.items?.max ?? 30);

/** A save may send only what changed; unknown fields are rejected */
export const sectionSchema = (def: SectionDef) =>
  z
    .object({
      isActive: z.boolean(),
      ...zFields(def.fields),
      ...(def.items
        ? { items: z.array(z.object(zFields(def.items.fields)).strict()).min(def.items.min ?? 0).max(itemsMax(def)) }
        : {}),
    })
    .partial()
    .strict();

// ─── Defaults and admin metadata ─────────────────────────────────────────────

export const sectionDefaults = (def: SectionDef) => ({ isActive: true, ...def.defaults });

const fieldMeta = (fields: Fields) =>
  Object.entries(fields).map(([key, spec]) => ({
    key,
    max: spec.max,
    ...(spec.options ? { options: spec.options } : {}),
    ...(spec.required ? { required: true } : {}),
    ...(spec.rich ? { rich: true } : {}),
  }));

/** What the admin editor needs to draw a section: field order, dropdowns, list labels */
export const sectionMeta = (key: string, def: SectionDef) => ({
  key,
  name: def.name,
  fields: fieldMeta(def.fields),
  items: def.items
    ? {
        label: def.items.label,
        addLabel: def.items.addLabel,
        canAdd: !def.items.fixed,
        max: itemsMax(def),
        min: def.items.min ?? 0,
        fields: fieldMeta(def.items.fields),
      }
    : null,
});
