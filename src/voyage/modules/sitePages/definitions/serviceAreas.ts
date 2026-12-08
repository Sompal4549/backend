import { image, link, oneOf, page, req, rich, section, text } from "../sitePages.fields";
import { WEBSITE_ICONS } from "../iconOptions";

/** The page's pictures in Cloudinary (uploaded by `npm run seed:service-areas` from scripts/seed-assets/service-areas) */
const img = (file: string) => `https://res.cloudinary.com/dsqgioprw/image/upload/moksha-voyage/service-areas/${file}`;

/** The live website's address (canonical URL, share links) */
const SITE = "https://mokshavoyage.in";
/** Share picture for link previews: the hero photo cut to 1200 × 630 by Cloudinary */
const OG_IMAGE = "https://res.cloudinary.com/dsqgioprw/image/upload/c_fill,g_auto,w_1200,h_630,q_auto,f_jpg/moksha-voyage/service-areas/hero-photo.webp";

/** Website "/service-areas" (components/service-areas/*). Subtitles are rich text (bold, italic, links, line breaks). */
export const serviceAreasPage = page({
  key: "serviceAreas",
  title: "Service Areas",
  path: "/service-areas",
  seo: {
    metaTitle: "Service Areas | Moksha Voyage",
    metaDescription:
      "Funeral, cremation and last-rites support in Varanasi, Haridwar, Rishikesh, Prayagraj, Gaya, Ujjain and across India, with help for families abroad.",
    metaKeywords:
      "moksha voyage service areas, funeral services varanasi, antim sanskar haridwar, asthi visarjan rishikesh, pind daan gaya, last rites prayagraj, funeral services ujjain, international repatriation to india",
    h1Tag: "Service Areas",
    breadcrumbName: "Service Areas",
    canonicalUrl: `${SITE}/service-areas`,
    canonicalTag: `<link rel="canonical" href="${SITE}/service-areas" />`,
    ogTitle: "Service Areas Across India & Abroad | Moksha Voyage",
    ogDescription:
      "Dignified funeral and last-rites support in Varanasi, Haridwar, Rishikesh, Prayagraj, Gaya, Ujjain and more, plus help for families in the USA, UK, Canada, Australia, UAE and Singapore.",
    ogImage: OG_IMAGE,
    openGraphTags: [
      '<meta property="og:type" content="website" />',
      '<meta property="og:site_name" content="Moksha Voyage" />',
      '<meta property="og:title" content="Service Areas Across India & Abroad | Moksha Voyage" />',
      '<meta property="og:description" content="Dignified funeral and last-rites support across sacred cities in India, and help for families around the world." />',
      `<meta property="og:url" content="${SITE}/service-areas" />`,
      `<meta property="og:image" content="${OG_IMAGE}" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
      '<meta property="og:image:alt" content="An elderly couple on the ghats of Varanasi at sunrise" />',
      '<meta name="twitter:card" content="summary_large_image" />',
      '<meta name="twitter:title" content="Service Areas Across India & Abroad | Moksha Voyage" />',
      '<meta name="twitter:description" content="Dignified funeral and last-rites support across sacred cities in India, and help for families around the world." />',
      `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    ].join("\n"),
    schemaMarkup: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
              { "@type": "ListItem", position: 2, name: "Service Areas", item: `${SITE}/service-areas` },
            ],
          },
          {
            "@type": "Service",
            name: "Funeral and Last Rites Support",
            serviceType: "Funeral, cremation, asthi visarjan and repatriation services",
            url: `${SITE}/service-areas`,
            provider: { "@type": "Organization", name: "Moksha Voyage", url: SITE },
            areaServed: [
              ...["Varanasi", "Haridwar", "Rishikesh", "Prayagraj", "Gaya", "Ujjain", "Delhi", "Mumbai", "Bengaluru", "Kolkata", "Ayodhya", "Vrindavan"].map(
                (name) => ({ "@type": "City", name }),
              ),
              ...["India", "United States", "United Kingdom", "Canada", "Australia", "United Arab Emirates", "Singapore"].map((name) => ({
                "@type": "Country",
                name,
              })),
            ],
          },
        ],
      },
      null,
      2,
    ),
  },
  sections: {
    hero: section({
      name: "Hero",
      fields: { breadcrumb: text(120), title: text(120), titleAccent: text(120), subtitle: rich(300), image: image(), imageAlt: text(300) },
      defaults: {
        breadcrumb: "Service Areas",
        title: "Service",
        titleAccent: "Areas",
        subtitle: "Our support is available across major cities and sacred destinations in India and around the world.",
        image: img("hero-photo.webp"),
        imageAlt: "An elderly couple sitting on the ghats of Varanasi at sunrise, looking at the boats on the Ganga",
      },
    }),
    pillars: section({
      name: "Pillars",
      fields: {},
      items: {
        label: "Pillars",
        addLabel: "Add Pillar",
        max: 10,
        fields: { iconName: oneOf(WEBSITE_ICONS), text: req(150) },
      },
      defaults: {
        items: [
          { iconName: "fi-sr-users", text: "Trusted Support Across India" },
          { iconName: "fi-sr-memo", text: "Coordination with Local Authorities" },
          { iconName: "fi-sr-shield-check", text: "Experienced On-Ground Team" },
          { iconName: "fi-sr-globe", text: "Assistance for Domestic & International" },
          { iconName: "fi-sr-phone-call", text: "Available 24 × 7" },
        ],
      },
    }),
    indiaPresence: section({
      name: "Our Presence in India",
      fields: { title: text(150), subtitle: rich(400), buttonLabel: text(80), buttonHref: link() },
      items: {
        label: "City Cards",
        addLabel: "Add City",
        max: 18,
        fields: { name: req(80), state: text(80), photo: image(), photoAlt: text(200) },
      },
      defaults: {
        title: "Our Presence in India",
        subtitle:
          "We provide complete support across major cities and sacred locations, ensuring smooth and dignified arrangements for your loved ones.",
        buttonLabel: "View All Indian Locations",
        buttonHref: "/contact-us",
        items: [
          { name: "Varanasi", state: "Uttar Pradesh", photo: img("city-varanasi.jpg"), photoAlt: "Varanasi, Uttar Pradesh" },
          { name: "Haridwar", state: "Uttarakhand", photo: img("city-haridwar.jpg"), photoAlt: "Haridwar, Uttarakhand" },
          { name: "Rishikesh", state: "Uttarakhand", photo: img("city-rishikesh.jpg"), photoAlt: "Rishikesh, Uttarakhand" },
          { name: "Prayagraj", state: "Uttar Pradesh", photo: img("city-prayagraj.jpg"), photoAlt: "Prayagraj, Uttar Pradesh" },
          { name: "Gaya", state: "Bihar", photo: img("city-gaya.jpg"), photoAlt: "Gaya, Bihar" },
          { name: "Ujjain", state: "Madhya Pradesh", photo: img("city-ujjain.jpg"), photoAlt: "Ujjain, Madhya Pradesh" },
        ],
      },
    }),
    // The card beside "Our Presence in India"
    majorCities: section({
      name: "Major Cities We Cover",
      fields: { title: text(120), image: image(), imageAlt: text(300) },
      items: {
        label: "Cities (shown in two columns, left to right)",
        addLabel: "Add City",
        max: 40,
        fields: { name: req(80) },
      },
      defaults: {
        title: "Major Cities We Cover",
        image: img("india-map.jpg"),
        imageAlt: "Map of India with markers on the cities we cover",
        items: ["Varanasi", "Delhi", "Haridwar", "Mumbai", "Rishikesh", "Bengaluru", "Prayagraj", "Chennai", "Gaya", "Kolkata", "Ujjain", "Hyderabad", "Ayodhya", "Ahmedabad", "Nashik", "Pune", "Vrindavan", "Indore", "Mathura", "and more…"].map(
          (name) => ({ name }),
        ),
      },
    }),
    international: section({
      name: "International Service Areas",
      fields: { title: text(150), subtitle: rich(400), buttonLabel: text(80), buttonHref: link() },
      items: {
        label: "Countries",
        addLabel: "Add Country",
        max: 14,
        fields: { name: req(80), photo: image(), photoAlt: text(200) },
      },
      defaults: {
        title: "International Service Areas",
        subtitle: "We assist families across the world with travel, documentation and local arrangements for last rites in India.",
        buttonLabel: "View International Support",
        buttonHref: "/international",
        items: [
          { name: "USA", photo: img("country-usa.jpg"), photoAlt: "USA" },
          { name: "UK", photo: img("country-uk.jpg"), photoAlt: "UK" },
          { name: "Canada", photo: img("country-canada.jpg"), photoAlt: "Canada" },
          { name: "Australia", photo: img("country-australia.jpg"), photoAlt: "Australia" },
          { name: "UAE", photo: img("country-uae.jpg"), photoAlt: "UAE" },
          { name: "Singapore", photo: img("country-singapore.jpg"), photoAlt: "Singapore" },
          { name: "Other Countries", photo: img("country-other.jpg"), photoAlt: "Other countries" },
        ],
      },
    }),
    howWeSupport: section({
      name: "How We Support Across Locations",
      fields: { title: text(150), subtitle: rich(300), image: image(), imageAlt: text(300) },
      items: {
        label: "Support Points",
        addLabel: "Add Point",
        max: 8,
        fields: { iconName: oneOf(WEBSITE_ICONS), title: req(120), text: text(300) },
      },
      defaults: {
        title: "How We Support Across Locations",
        subtitle: "Our team ensures all arrangements are coordinated smoothly, wherever you are.",
        image: img("how-photo.jpg"),
        imageAlt: "Hands holding a lit diya beside the river at dusk",
        items: [
          { iconName: "fi-sr-plane-alt", title: "Travel Assistance", text: "Support for family travel and stay arrangements." },
          { iconName: "document-lines", title: "Local Coordination", text: "Liaison with authorities and service providers." },
          { iconName: "fi-sr-users-alt", title: "On-Ground Team", text: "Trusted partners in major locations." },
          { iconName: "fi-sr-settings", title: "Complete Guidance", text: "From documentation to final rituals." },
        ],
      },
    }),
    needAssistance: section({
      name: "Need Assistance",
      fields: {
        title: text(150),
        subtitle: rich(300),
        buttonLabel: text(60),
        buttonHref: link(),
        callLabel: text(60),
        image: image(),
        imageAlt: text(300),
      },
      defaults: {
        title: "Need Assistance for a Specific Location?",
        subtitle: "Talk to our team and get complete guidance for your requirements.",
        buttonLabel: "Get a Free Consultation",
        buttonHref: "/contact-us",
        callLabel: "Call Now",
        image: img("cta-photo.jpg"),
        imageAlt: "Hands folded in prayer beside the river at dusk",
      },
    }),
  },
});
