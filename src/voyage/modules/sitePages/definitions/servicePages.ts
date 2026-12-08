import { quickAnswersSection } from "./quickAnswers";
import { image, oneOf, page, PageDef, req, section, SectionDef, text } from "../sitePages.fields";
import { SERVICE_PAGE_CONTENT } from "./servicePages.content";

/**
 * The individual service pages (/services/<slug>). They are built from three website templates, so each
 * template has one mapping from its content to admin sections, used for every page made with it:
 *   booking       → components/service-booking   (Cremation, Asthi Visarjan, Mortuary, ...)
 *   simpleBooking → components/mortuary-preservation/MortuaryBooking (Pind Daan, Tarpan, Shradh, ...)
 *   sewa          → components/sewa-package      (Samman, Shraddha, Moksha Sankalp Sewa)
 * The website's lib/servicePageContent.ts reads the same sections back into the template's config, so the two
 * files must keep the same section and field keys. Layout settings (sizes, flags) stay in the website's code.
 *
 * Text conventions: "two lines" fields keep the line break as "\n"; lists of choices are one per line.
 * Icons: either a line-icon name from the dropdown or an uploaded image (the image wins when both are set).
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;

export interface ServicePageSeed {
  key: string;
  slug: string;
  template: "booking" | "simpleBooking" | "sewa";
  title: string;
  description: string;
  content: Json;
}

// Line icons drawn in the website (components/service-booking/icons.tsx, components/mortuary-preservation/icons.tsx)
const BOOKING_ICONS = ["", "shield-check", "snowflake", "hands-heart", "clock-247", "clipboard-check", "truck", "users-three", "arrow-right", "arrow-head", "lotus", "user", "phone", "mail", "map-pin", "calendar-lines", "calendar-checks", "clock", "file-lines", "check", "chevron-down", "plane", "bed", "support-headset", "urn", "waves", "pandit", "car", "calendar-check", "hands-lotus", "gear-check", "om", "phone-call", "books", "pyre", "handshake", "file-check", "circle-check", "namaste", "lamp-lotus", "diya", "home", "temple", "flower", "flame", "calendar-plus", "headset", "award", "calendar-clock"] as const;
const SIMPLE_ICONS = ["", "shield-check", "snowflake", "hands-heart", "clock-247", "clipboard-check", "truck", "users-three", "arrow-right", "arrow-head", "lotus", "user", "phone", "mail", "map-pin", "calendar-lines", "calendar-checks", "clock", "file-lines", "check", "plane", "urn", "urn-heart", "doc-check", "namaste", "control-tower", "tower", "headset", "cloche", "leaf", "handshake", "chef-hat", "video", "film", "monitor", "download", "droplet", "book-open", "package", "pandit-bust", "stones", "temple-roof", "shrine", "temple"] as const;

export const lines = (value: Json) => (Array.isArray(value) ? value.join("\n") : String(value ?? ""));
const isImagePath = (icon: Json) => typeof icon === "string" && icon.startsWith("/");
/** An icon default: a name for the dropdown, or an image path */
const iconDefaults = (icon: Json) => (isImagePath(icon) ? { iconName: "", iconImage: icon } : { iconName: icon ?? "", iconImage: "" });

export const LINE_ICONS = BOOKING_ICONS;

const ICON_ITEM = (icons: readonly string[]) => ({ title: req(120), iconName: oneOf(icons), iconImage: image() });

export const SERVICE_PAGE_PATH = (slug: string) => `/services/${slug}`;

const seo = (p: ServicePageSeed) => ({
  metaTitle: `${p.title} | Moksha Voyage`,
  metaDescription: p.description,
  h1Tag: p.title,
  breadcrumbName: p.title,
});

// ─── booking ─────────────────────────────────────────────────────────────────

function bookingSections(c: Json): Record<string, SectionDef> {
  const sections: Record<string, SectionDef> = {
    hero: section({
      name: "Hero",
      fields: { title: text(150), titleAccent: text(80), text: text(600), image: image(), imageAlt: text(300) },
      defaults: { title: lines(c.hero.titleLines), titleAccent: c.hero.titleAccent, text: c.hero.text, image: c.hero.photo, imageAlt: c.hero.photoAlt },
    }),
    features: section({
      name: "Feature Strip",
      fields: {},
      items: { label: "Features", addLabel: "Add Feature", fixed: true, fields: ICON_ITEM(BOOKING_ICONS) },
      defaults: { items: c.features.map((f: Json) => ({ title: lines(f.lines), ...iconDefaults(f.icon) })) },
    }),
    includes: section({
      name: "Services Included",
      fields: { title: text(150), image: image(), imageAlt: text(300), decorImage: image(), decorImageAlt: text(200) },
      items: { label: "List", addLabel: "Add Line", max: c.includes.items.length + 2, fields: { text: req(200) } },
      defaults: {
        title: c.includes.title,
        image: c.includes.photo,
        imageAlt: c.includes.photoAlt,
        decorImage: c.includes.decor,
        decorImageAlt: "Lotus flower decoration",
        items: c.includes.items.map((t: string) => ({ text: t })),
      },
    }),
  };
  if (c.includes.side) {
    sections.includesSide = section({
      name: "Second List Card",
      fields: { title: text(150), subtitle: text(150), iconName: oneOf(BOOKING_ICONS) },
      items: { label: "List", addLabel: "Add Line", max: c.includes.side.items.length + 2, fields: { text: req(200) } },
      defaults: {
        title: c.includes.side.title,
        subtitle: c.includes.side.subtitle ?? "",
        iconName: c.includes.side.icon,
        items: c.includes.side.items.map((t: string) => ({ text: t })),
      },
    });
  }
  sections.process = section({
    name: "Process Bar",
    fields: { title: text(120), ghatsImage: image(), ghatsImageAlt: text(300) },
    items: { label: "Steps", addLabel: "Add Step", fixed: true, fields: ICON_ITEM(BOOKING_ICONS) },
    defaults: {
      title: lines(c.process.title),
      ghatsImage: c.process.ghats,
      ghatsImageAlt: "Ghats of the Ganga at sunset",
      items: c.process.steps.map((s: Json) => ({ title: lines(s.lines), ...iconDefaults(s.icon) })),
    },
  });
  return { ...sections, ...bookingFormSections(c.form) };
}

/** The shared booking card (components/service-booking/BookingForm): its wording, requirement options and fields */
export function bookingFormSections(form: Json): Record<string, SectionDef> {
  const c = { form };
  const sections: Record<string, SectionDef> = {};
  sections.bookingForm = section({
    name: "Booking Card",
    fields: {
      title: text(150),
      headerIconName: oneOf(BOOKING_ICONS),
      headerImage: image(),
      headerImageAlt: text(200),
      requirementLabel: text(80),
      dateLabel: text(80),
      detailsPlaceholder: text(300),
      submitLabel: text(60),
    },
    items: { label: "Service Requirement Options", addLabel: "Add Option", fixed: true, fields: { value: req(150), title: req(150) } },
    defaults: {
      title: lines(c.form.title),
      headerIconName: c.form.headerIcon ?? "",
      headerImage: c.form.headerArt,
      headerImageAlt: c.form.headerArtAlt ?? "Diya and flowers on a navy background with a gold wave",
      requirementLabel: c.form.requirementLabel,
      dateLabel: c.form.dateLabel ?? "",
      detailsPlaceholder: c.form.detailsPlaceholder,
      submitLabel: c.form.submit,
      items: c.form.requirements.map((r: Json) => ({ value: r.value, title: lines(r.lines) })),
    },
  });
  sections.formFields = section({
    name: "Booking Card Fields",
    fields: {},
    // choices: drop-down options, one per line (text fields have none)
    items: { label: "Fields", addLabel: "Add Field", fixed: true, fields: { label: req(150), choices: text(2000) } },
    defaults: { items: c.form.fields.map((f: Json) => ({ label: f.label, choices: f.kind === "select" ? f.options.join("\n") : "" })) },
  });
  return sections;
}

// ─── simpleBooking ───────────────────────────────────────────────────────────

function simpleBookingSections(c: Json): Record<string, SectionDef> {
  const sections: Record<string, SectionDef> = {
    hero: section({
      name: "Hero",
      fields: { title: text(150), titleAccent: text(80), text: text(600), image: image(), imageAlt: text(300) },
      defaults: { title: lines(c.hero.titleLines), titleAccent: c.hero.titleAccent, text: c.hero.text, image: c.photos.hero, imageAlt: c.photos.heroAlt },
    }),
    features: section({
      name: "Feature Strip",
      fields: {},
      items: { label: "Features", addLabel: "Add Feature", fixed: true, fields: { title: req(120), iconName: oneOf(SIMPLE_ICONS) } },
      defaults: { items: c.features.map((f: Json) => ({ title: lines(f.lines), iconName: f.icon })) },
    }),
    includes: section({
      name: "Services Included",
      fields: { title: text(150), image: image(), imageAlt: text(300) },
      items: { label: "List", addLabel: "Add Line", max: c.includes.items.length + 2, fields: { text: req(200) } },
      defaults: {
        title: c.includes.title,
        image: c.photos.includes,
        imageAlt: c.photos.includesAlt,
        items: c.includes.items.map((t: string) => ({ text: t })),
      },
    }),
  };
  if (c.includes.locations) {
    const l = c.includes.locations;
    sections.includesLocations = section({
      name: "Second List Card",
      fields: { title: text(150), subtitle: text(150), iconName: oneOf(SIMPLE_ICONS) },
      // subtitle: the small note after the name (optional)
      items: { label: "List", addLabel: "Add Line", max: l.items.length + 3, fields: { title: req(150), subtitle: text(150) } },
      defaults: {
        title: l.title,
        subtitle: l.subtitle ?? "",
        iconName: l.icon ?? "",
        items: l.items.map((i: Json) => ({ title: i.name, subtitle: i.note ?? "" })),
      },
    });
  }
  sections.process = section({
    name: "Process Bar",
    fields: { title: text(120) },
    items: { label: "Steps", addLabel: "Add Step", fixed: true, fields: { title: req(120), iconName: oneOf(SIMPLE_ICONS) } },
    defaults: { title: lines(c.process.title), items: c.process.steps.map((s: Json) => ({ title: lines(s.lines), iconName: s.icon })) },
  });
  sections.bookingForm = section({
    name: "Booking Card",
    fields: {
      title: text(150),
      requirementLabel: text(80),
      pickupLabel: text(120),
      ...(c.fields.facility ? { facilityLabel: text(150) } : {}),
      detailsPlaceholder: text(300),
      submitLabel: text(60),
    },
    items: { label: "Service Requirement Options", addLabel: "Add Option", fixed: true, fields: { value: req(150), title: req(150) } },
    defaults: {
      title: lines(c.form.title),
      requirementLabel: c.form.requirementLabel,
      pickupLabel: c.fields.pickup,
      ...(c.fields.facility ? { facilityLabel: c.fields.facility } : {}),
      detailsPlaceholder: c.fields.details,
      submitLabel: c.form.submit,
      items: c.form.requirements.map((r: Json) => ({ value: r.value, title: lines(r.lines) })),
    },
  });
  return sections;
}

// ─── sewa ────────────────────────────────────────────────────────────────────

function sewaSections(c: Json): Record<string, SectionDef> {
  const sections: Record<string, SectionDef> = {
    hero: section({
      name: "Hero",
      fields: {
        eyebrow: text(80),
        // the title is printed as: before + accent (orange) + after
        titleBefore: text(80),
        titleAccent: text(80),
        titleAfter: text(80),
        tagline: text(150),
        text: text(600),
        image: image(),
        imageAlt: text(300),
      },
      defaults: {
        eyebrow: c.hero.eyebrow,
        titleBefore: c.hero.title.before,
        titleAccent: c.hero.title.accent,
        titleAfter: c.hero.title.after,
        tagline: c.hero.tagline,
        text: c.hero.text,
        image: c.hero.photo,
        imageAlt: c.hero.photoAlt,
      },
    }),
  };
  if (c.features) {
    sections.features = section({
      name: "Feature Strip",
      fields: {},
      items: { label: "Features", addLabel: "Add Feature", fixed: true, fields: { title: req(120), iconName: oneOf(BOOKING_ICONS) } },
      defaults: { items: c.features.map((f: Json) => ({ title: lines(f.lines), iconName: f.icon })) },
    });
  }
  sections.inclusions = section({
    name: "Inclusions",
    fields: { title: text(150), badge: text(80) },
    items: { label: "Inclusions", addLabel: "Add Inclusion", max: 16, fields: { iconName: oneOf(BOOKING_ICONS), title: req(120), text: text(300) } },
    defaults: {
      title: c.inclusions.title,
      badge: c.inclusions.badge,
      items: c.inclusions.items.map((i: Json) => ({ iconName: i.icon, title: i.title, text: i.text })),
    },
  });
  sections.howItWorks = section({
    name: "How It Works",
    fields: { title: text(150) },
    items: { label: "Steps", addLabel: "Add Step", fixed: true, fields: { title: req(120), iconName: oneOf(BOOKING_ICONS) } },
    defaults: { title: c.howItWorks.title, items: c.howItWorks.steps.map((s: Json) => ({ title: lines(s.lines), iconName: s.icon })) },
  });
  sections.whyChoose = section({
    name: "Why Choose",
    fields: { title: text(200), ...(c.bottomArt ? { bottomImage: image(), bottomImageAlt: text(300) } : {}) },
    items: { label: "Reasons", addLabel: "Add Reason", fixed: true, fields: { title: req(120), iconName: oneOf(BOOKING_ICONS) } },
    defaults: {
      title: lines(c.whyChoose.title),
      ...(c.bottomArt ? { bottomImage: c.bottomArt, bottomImageAlt: "Ghats of the Ganga along the river" } : {}),
      items: c.whyChoose.items.map((i: Json) => ({ title: lines(i.lines), iconName: i.icon })),
    },
  });
  sections.requestForm = section({
    name: "Request Form",
    fields: {
      title: text(150),
      subtitle: text(300),
      locationLabel: text(120),
      dateLabel: text(80),
      submitLabel: text(60),
    },
    items: { label: "Service Locations", addLabel: "Add Location", max: 40, fields: { title: req(120) } },
    defaults: {
      title: c.form.title,
      subtitle: c.form.subtitle,
      locationLabel: c.form.locationLabel ?? "",
      dateLabel: c.form.dateLabel ?? "",
      submitLabel: c.form.submit,
      items: c.form.locations.map((title: string) => ({ title })),
    },
  });
  return sections;
}

const BUILDERS = { booking: bookingSections, simpleBooking: simpleBookingSections, sewa: sewaSections };

/** The page's sections, plus its Quick answers when the keyword strategy has questions for it */
function withQuickAnswers(pageKey: string, sections: Record<string, SectionDef>): Record<string, SectionDef> {
  const quick = quickAnswersSection(pageKey);
  return quick ? { ...sections, quickAnswers: quick } : sections;
}

/** Pages & CMS title of a service page: "Service – <page title>" so they sort together */
export const servicePages: PageDef[] = SERVICE_PAGE_CONTENT.map((p) =>
  page({
    key: p.key,
    title: `Service – ${p.title}`,
    path: SERVICE_PAGE_PATH(p.slug),
    seo: seo(p),
    sections: withQuickAnswers(p.key, BUILDERS[p.template](p.content)),
  }),
);
