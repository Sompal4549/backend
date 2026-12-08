import { image, link, page, req, rich, section, text } from "../sitePages.fields";

/** The live website's address (canonical URL) */
const SITE = "https://mokshavoyage.in";

/** The page's pictures in Cloudinary (uploaded by `npm run seed:pre-booking-registration` from scripts/seed-assets/pre-booking-registration) */
const img = (file: string) => `https://res.cloudinary.com/dsqgioprw/image/upload/moksha-voyage/pre-booking-registration/${file}`;

/**
 * Website "/pre-booking-registration" (components/pre-booking-registration/*): the hero, the heading above the
 * registration form and the "Here to help you plan" side card. The form's own fields, validation and the
 * enquiry it sends are code and stay as they are.
 */
export const preBookingRegistrationPage = page({
  key: "preBookingRegistration",
  title: "Pre-Booking Registration",
  path: "/pre-booking-registration",
  seo: {
    metaTitle: "Pre-Booking Registration | Plan Today. Peace of Mind Tomorrow | Moksha Voyage",
    metaDescription:
      "Plan funeral arrangements and rituals through the first year. Pre-book antim sanskar, rituals, documentation, and personalized support with Moksha Voyage.",
    h1Tag: "Plan Today. Peace of Mind Tomorrow.",
    breadcrumbName: "Pre-Booking Registration",
    canonicalUrl: `${SITE}/pre-booking-registration`,
    canonicalTag: `<link rel="canonical" href="${SITE}/pre-booking-registration" />`,
    ogTitle: "Pre-Booking Registration | Moksha Voyage",
    ogDescription: "Register to plan funeral arrangements and first-year rituals in advance, with a dedicated Moksha Saathi.",
  },
  sections: {
    hero: section({
      name: "Hero",
      fields: {
        eyebrow: text(60),
        title: text(120),
        description: rich(300),
        buttonLabel: text(60),
        secondaryButtonLabel: text(60),
        secondaryButtonHref: link(),
        image: image(),
        imageAlt: text(200),
      },
      defaults: {
        eyebrow: "Pre-Booking Registration",
        title: "Plan Today.\nPeace of Mind\nTomorrow.",
        description:
          "Plan funeral arrangements and rituals through the first year. Thoughtful, dignified, and stress-free pre-planning for you and your family.",
        buttonLabel: "Start Registration",
        secondaryButtonLabel: "Speak with a Moksha Saathi",
        secondaryButtonHref:
          "https://wa.me/919220147229?text=Hello%20Moksha%20Voyage%2C%20I%20would%20like%20to%20speak%20with%20a%20Moksha%20Saathi%20about%20pre-booking.",
        image: img("hero-banner.webp"),
        imageAlt: "Plan Today. Peace of Mind Tomorrow. - Moksha Voyage",
      },
    }),
    formIntro: section({
      name: "Registration Form Heading",
      fields: { title: req(80), subtitle: text(160) },
      defaults: {
        title: "Pre-Booking Registration",
        subtitle: "Plan with care. Give your family peace of mind.",
      },
    }),
    helpCard: section({
      name: "Help Card (Right Side)",
      fields: {
        image: image(),
        imageAlt: text(200),
        title: text(80),
        subtitle: text(160),
        point1: text(80),
        point2: text(80),
        point3: text(80),
        buttonLabel: text(60),
        buttonHref: link(),
        nextTitle: text(80),
        step1: text(80),
        step2: text(80),
        step3: text(80),
        note: rich(240),
      },
      defaults: {
        image: img("advisor-saathi.webp"),
        imageAlt: "Moksha Saathi Counselor",
        title: "Here to help you plan",
        subtitle: "Speak with a Moksha Saathi for personal guidance.",
        point1: "Planning for yourself or family",
        point2: "Support for NRI & remote families",
        point3: "Rituals through the first year",
        buttonLabel: "Speak with a Moksha Saathi",
        buttonHref:
          "https://wa.me/919220147229?text=Hello%20Moksha%20Voyage%2C%20I%20would%20like%20guidance%20on%20Pre-Booking%20Registration.",
        nextTitle: "What happens next?",
        step1: "We understand your wishes",
        step2: "You receive a written quotation",
        step3: "Confirm your selected arrangements",
        note: "Registration is an enquiry. Booking is confirmed after written acceptance and applicable payment.",
      },
    }),
  },
});
