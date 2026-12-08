import { image, link, oneOf, page, req, rich, section, text, type FieldSpec, type Fields } from "../sitePages.fields";
import { PRE_BOOKING_ICONS } from "../iconOptions";

/** The page's pictures in Cloudinary (uploaded by `npm run seed:pre-booking` from scripts/seed-assets/pre-booking) */
const img = (file: string) => `https://res.cloudinary.com/dsqgioprw/image/upload/moksha-voyage/pre-booking/${file}`;

/** The live website's address (canonical URL, share links) */
const SITE = "https://mokshavoyage.in";
/** Share picture for link previews: the hero photo cut to 1200 × 630 by Cloudinary */
const OG_IMAGE = "https://res.cloudinary.com/dsqgioprw/image/upload/c_fill,g_east,w_1200,h_630,q_auto,f_jpg/moksha-voyage/pre-booking/hero.webp";
const ICON = oneOf(PRE_BOOKING_ICONS);
const NO_ICON = "flame";

/** n numbered lines, each with its own icon: point1 + point1Icon … (a list inside a list item is not possible, so
 *  every line is a pair of fields; an empty text hides the line on the website) */
const pointFields = (prefix: string, n: number, max = 90): Fields =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => i + 1).flatMap<[string, FieldSpec]>((k) => [[`${prefix}${k}`, text(max)], [`${prefix}${k}Icon`, ICON]]));
const pointValues = (prefix: string, n: number, rows: [icon: string, text: string][]) =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => i + 1).flatMap<[string, string]>((k) => [[`${prefix}${k}`, rows[k - 1]?.[1] ?? ""], [`${prefix}${k}Icon`, rows[k - 1]?.[0] ?? NO_ICON]]));
/** n numbered plain lines (shown with an orange dot) */
const lineFields = (prefix: string, n: number, max = 120): Fields =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => [`${prefix}${i + 1}`, text(max)]));
const lineValues = (prefix: string, n: number, rows: string[]) =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => [`${prefix}${i + 1}`, rows[i] ?? ""]));

type Card = { title: string; image: string; imageAlt: string; iconName: string; href: string; points: [string, string][] };
const card = (c: Card) => ({
  title: c.title,
  image: img(c.image),
  imageAlt: c.imageAlt,
  iconImage: img(`${c.iconName}.png`),
  iconImageAlt: `${c.title} icon`,
  iconName: c.iconName,
  href: c.href,
  moreLabel: "More Information",
  ...pointValues("point", 5, c.points),
});

/** "Services Available for Advance Planning" and "Continuing the Sacred Journey": the same layout, three cards each */
const serviceCards = (name: string, defaults: { eyebrow: string; title: string; titleAccent: string; description: string; items: Card[] }) =>
  section({
    name,
    fields: { eyebrow: text(60), title: text(80), titleAccent: text(80), description: rich(300) },
    items: {
      label: "Cards",
      addLabel: "Add Card",
      min: 1,
      max: 6,
      fields: {
        image: image(true),
        imageAlt: text(200),
        title: req(60),
        iconImage: image(),
        iconImageAlt: text(200),
        iconName: ICON,
        href: link(),
        moreLabel: text(40),
        ...pointFields("point", 5, 70),
      },
    },
    defaults: {
      eyebrow: defaults.eyebrow,
      title: defaults.title,
      titleAccent: defaults.titleAccent,
      description: defaults.description,
      items: defaults.items.map(card),
    },
  });

const FAQS: [string, string][] = [
  ["What can I plan in advance?", "You can pre-plan Antim Sanskar and cremation arrangements, along with key rituals for the first year, including Asthi Visarjan, Pind Daan, Terahvi, monthly Shradh and Barsi."],
  ["Can the plan follow our family traditions?", "Yes. Your Moksha Saathi records your family customs, community practices and special wishes, and the rituals are planned accordingly."],
  ["What if we don’t know the dates yet?", "You can plan the services now and share the dates later. Many dates depend on the day of the final rites, and your Moksha Saathi will help you schedule them when the time comes."],
  ["Is advance planning available in my city?", "We support families across major cities and sacred destinations in India and abroad. Speak with a Moksha Saathi to confirm availability for your city."],
  ["Can I modify my plan later?", "Speak with your Moksha Saathi about any change. An updated plan and quotation is confirmed with you in writing."],
  ["Can I plan just one ritual or puja?", "Yes. You can plan a single ritual, a few services or the complete journey from Antim Sanskar to the first Barsi."],
  ["Can I plan for a family member?", "Yes. You can plan for yourself or on behalf of a parent or family member, and nominate one family contact."],
  ["How do I start planning with a Moksha Saathi?", "Choose “Speak with a Moksha Saathi”, share your requirements, and our care team will guide you through plan selection, a personal consultation and a written quotation."],
  ["How does the payment work?", "Payment terms are shared with your quotation. Your booking is confirmed in writing once the agreed booking requirements are met."],
  ["What is the cancellation and refund policy?", "Cancellation and refund terms are shared in writing with your quotation. You can also read our Refund Policy or speak with a Moksha Saathi."],
  ["Will the service cost change in the future?", "Your Moksha Saathi will explain which costs are confirmed in your quotation and which may change, so you know what to expect."],
  ["What pilgrimage services are included?", "It depends on the plan. Samman Sewa covers local ritual support, Shraddha Sewa includes Haridwar immersion journey coordination, and Moksha Sankalp Sewa includes Haridwar Asthi Visarjan and Gaya Ji pilgrimage coordination."],
];

/** Website "/pre-booking" (components/pre-booking/*), built from the "MV-Pre Booking" design */
export const preBookingPage = page({
  key: "preBooking",
  title: "Pre-Booking",
  path: "/pre-booking",
  seo: {
    metaTitle: "Pre-Booking & Advance Planning | Moksha Voyage",
    metaDescription:
      "Plan funeral arrangements and first-year rituals in advance: Antim Sanskar, Asthi Visarjan, Terahvi, Shradh and Barsi, with NRI support.",
    metaKeywords:
      "funeral pre-booking, advance funeral planning, antim sanskar pre-planning, asthi visarjan haridwar, pind daan gaya, terahvi shradh barsi, nri funeral coordination, moksha voyage sewa packages",
    h1Tag: "Pre-Booking & Advance Planning",
    breadcrumbName: "Pre-Booking & Advance Planning",
    canonicalUrl: `${SITE}/pre-booking`,
    canonicalTag: `<link rel="canonical" href="${SITE}/pre-booking" />`,
    ogTitle: "Pre-Booking & Advance Planning | Moksha Voyage",
    ogDescription:
      "Plan your own funeral arrangements in advance, or arrange a single ritual or all rites through the first year, with a dedicated Moksha Saathi.",
    ogImage: OG_IMAGE,
    openGraphTags: [
      '<meta property="og:type" content="website" />',
      '<meta property="og:site_name" content="Moksha Voyage" />',
      '<meta property="og:title" content="Pre-Booking & Advance Planning | Moksha Voyage" />',
      '<meta property="og:description" content="Plan funeral arrangements and first-year rituals in advance, with a dedicated Moksha Saathi." />',
      `<meta property="og:url" content="${SITE}/pre-booking" />`,
      `<meta property="og:image" content="${OG_IMAGE}" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
      '<meta property="og:image:alt" content="An elderly couple planning with a Moksha Saathi" />',
      '<meta name="twitter:card" content="summary_large_image" />',
      '<meta name="twitter:title" content="Pre-Booking & Advance Planning | Moksha Voyage" />',
      '<meta name="twitter:description" content="Plan funeral arrangements and first-year rituals in advance, with a dedicated Moksha Saathi." />',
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
              { "@type": "ListItem", position: 2, name: "Pre-Booking & Advance Planning", item: `${SITE}/pre-booking` },
            ],
          },
          {
            "@type": "FAQPage",
            mainEntity: FAQS.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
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
      fields: {
        eyebrow: text(60),
        title: text(120),
        description: rich(300),
        buttonLabel: text(60),
        buttonHref: link(),
        image: image(),
        imageAlt: text(300),
      },
      defaults: {
        eyebrow: "MOKSHA VOYAGE",
        title: "Pre-Booking &\nAdvance Planning",
        description: "Plan your own funeral arrangements in advance. Families can also arrange a single ritual or plan all rites through the first year.",
        buttonLabel: "Speak with a Moksha Saathi",
        buttonHref: "/contact-us",
        image: img("hero.webp"),
        imageAlt: "An elderly couple planning their arrangements with a Moksha Saathi at a table",
      },
    }),
    heroStrip: section({
      name: "Hero Strip",
      fields: {},
      items: {
        label: "Strip Items",
        addLabel: "Add Item",
        min: 1,
        max: 5,
        fields: {
          image: image(),
          imageAlt: text(200),
          iconName: ICON,
          text: req(60),
        },
      },
      defaults: {
        items: [
          {
            image: img("strip-diya.png"),
            imageAlt: "Antim Sanskar & Cremation diya icon",
            iconName: "strip-diya",
            text: "Antim Sanskar & Cremation",
          },
          {
            image: img("strip-kalash.png"),
            imageAlt: "Asthi Visarjan & Pind Daan kalash icon",
            iconName: "strip-kalash",
            text: "Asthi Visarjan & Pind Daan",
          },
          {
            image: img("strip-calendar-lotus.png"),
            imageAlt: "Terahvi, Shradh & Barsi calendar lotus icon",
            iconName: "strip-calendar-lotus",
            text: "Terahvi, Shradh & Barsi",
          },
        ],
      },
    }),
    advanceServices: serviceCards("Services Available for Advance Planning", {
      eyebrow: "PRE-BOOKING SERVICES",
      title: "Services Available for",
      titleAccent: "Advance Planning",
      description:
        "Plan essential funeral arrangements, sacred immersion support and post-cremation rituals in advance\nwith dignity, clarity and family guidance.",
      items: [
        {
          title: "Antim Sanskar & Funeral",
          image: "antim-sanskar-and-funeral.webp",
          imageAlt: "Flowers around a white-draped bier",
          iconName: "pyre",
          href: "/services/cremation-antim-sanskar",
          points: [
            ["temple", "Cremation arrangements"],
            ["pandit", "Pandit / Purohit (Vedic rites)"],
            ["hearse", "Hearse / body transportation"],
            ["lotus", "Ritual samagri & offerings"],
            ["crematorium", "Crematorium / Ghat coordination"],
          ],
        },
        {
          title: "Asthi & Sacred Immersion",
          image: "ashthi-and-sacred-immersion.webp",
          imageAlt: "A copper kalash with white flowers and a pink lotus beside the river",
          iconName: "kalash",
          href: "/services/asthi-visarjan",
          points: [
            ["urn", "Asthi Sanchayan (collection of ashes)"],
            ["waves", "Asthi Visarjan (immersion of ashes)"],
            ["lotus", "Ganga Visarjan at Haridwar / Varanasi / Prayagraj"],
            ["pin", "Destination coordination & travel arrangements"],
          ],
        },
        {
          title: "Post-Cremation Rituals",
          image: "post-cremation-rituals.webp",
          imageAlt: "A ritual book tied with red thread, a rudraksha mala and a brass lamp",
          iconName: "users",
          href: "/services/terahvi-barsi",
          points: [
            ["calendar", "Dashgatra (day 10 rituals)"],
            ["calendar", "Ekadashah & Dwadashah (day 11 & 12)"],
            ["namaste", "Sapindikaran (ancestral merger ritual)"],
            ["terahvin", "Terahvin (day 13 ritual & prayer)"],
            ["lotus", "Pind Daan & Tarpan (ancestral offerings)"],
          ],
        },
      ],
    }),
    sacredJourney: serviceCards("Continuing the Sacred Journey", {
      eyebrow: "PRE-BOOKING SERVICES",
      title: "Continuing the",
      titleAccent: "Sacred Journey",
      description: "Plan spiritual prayers, recurring rituals and family arrangements through the first annual Shradh.",
      items: [
        {
          title: "Spiritual Pooja & Paath",
          image: "spiritual-pooja-and-path.webp",
          imageAlt: "The Garud Puran with marigolds and a brass lamp",
          iconName: "book-fill",
          href: "/services/pandit-purohit-support",
          points: [
            ["book-open", "Garud Puran Paath"],
            ["lotus", "Gayatri Mantra Jaap"],
            ["flame", "Shanti Havan & Pooja"],
            ["trishul", "Bhagavad Gita Paath"],
            ["namaste", "Traditional Vedic Prayers"],
          ],
        },
        {
          title: "Monthly & Annual Rituals",
          image: "monthly-and-annual-rituals.webp",
          imageAlt: "A kalash, flowers and pind offerings on a plate by the river at sunset",
          iconName: "calendar-check",
          href: "/services/shradh",
          points: [
            ["calendar", "Masik Shradh (Monthly)"],
            ["drop", "Monthly Tarpan"],
            ["pagoda", "Shanmāsik Rituals, if followed"],
            ["calendar", "First Annual Shradh"],
            ["diya", "Barsi & Pind Daan"],
          ],
        },
        {
          title: "Family & Ritual Coordination",
          image: "family-and-ritual-coordination.webp",
          imageAlt: "A family and a Moksha Voyage coordinator looking at a tablet together",
          iconName: "users-4",
          href: "/services/family-assistance-coordination",
          points: [
            ["cloche", "Brahmin Bhoj & Catering"],
            ["lotus", "Floral & Venue Arrangements"],
            ["van", "Family Travel & Accommodation"],
            ["user", "Pandit & Ritual Scheduling"],
            ["doc", "Documentation & Family Support"],
          ],
        },
      ],
    }),
    sewaPackages: section({
      name: "Pre-Booking Sewa Packages",
      fields: {
        eyebrow: text(60),
        title: text(80),
        titleAccent: text(80),
        description: rich(300),
        leftImage: image(),
        leftImageAlt: text(200),
        rightImage: image(),
        rightImageAlt: text(200),
      },
      items: {
        label: "Packages",
        addLabel: "Add Package",
        min: 1,
        max: 6,
        fields: {
          image: image(true),
          imageAlt: text(200),
          plan: text(40),
          title: req(60),
          subtitle: text(80),
          days: text(40),
          summary: text(160),
          scopeTitle: text(40),
          ...pointFields("scope", 6, 70),
          pilgrimTitle: text(40),
          ...lineFields("pilgrim", 3, 80),
          buttonLabel: text(40),
          href: link(),
        },
      },
      defaults: {
        eyebrow: "Moksha Voyage",
        title: "Pre-Booking",
        titleAccent: "Sewa Packages",
        description: "Choose a thoughtfully planned sewa package that supports your family from cremation day through the sacred rituals of the first year.",
        leftImage: img("sewa-package-left.webp"),
        leftImageAlt: "Temples and ghats lit up at night beside the river",
        rightImage: img("sewa-package-right.webp"),
        rightImageAlt: "Golden leaves on a branch",
        items: [
          {
            image: img("samman-sewa.webp"),
            imageAlt: "White flowers and a brass lamp on a plate",
            plan: "Essential Plan",
            title: "Samman Sewa",
            subtitle: "Cremation-Day & Immediate Ritual Support",
            days: "Day 1 – Day 3",
            summary: "Dignified assistance for the final journey and the first immediate rites.",
            scopeTitle: "Scope Includes",
            ...pointValues("scope", 6, [
              ["car", "Hearse / body transportation"],
              ["namaste", "Cremation arrangement (wood / electric)"],
              ["pandit", "Pandit / Purohit & essential samagri"],
              ["urn", "Asthi Sanchayan (collection of ashes)"],
              ["doc", "Documentation & family guidance"],
            ]),
            pilgrimTitle: "Pilgrimage Inclusion",
            ...lineValues("pilgrim", 3, ["Local ritual support only", "Haridwar / Gaya travel can be arranged separately"]),
            buttonLabel: "View Full Details",
            href: "/services/samman-sewa",
          },
          {
            image: img("shraddha-sewa.webp"),
            imageAlt: "A lake at sunrise with temples along the ghats",
            plan: "13-Day Ritual Plan",
            title: "Shraddha Sewa",
            subtitle: "From Antim Sanskar to Terahvi",
            days: "Day 1 – Day 13",
            summary: "A complete sacred journey from cremation to immersion and key 13-day rituals.",
            scopeTitle: "Scope Includes",
            ...pointValues("scope", 6, [
              ["layers", "All Samman Sewa services"],
              ["waves", "Asthi Visarjan at Haridwar"],
              ["calendar", "Dashgatra, Ekadashah & Dwadashah"],
              ["namaste", "Terahvi guidance & Shanti Paath"],
              ["users-3", "Brahmin Bhoj coordination"],
            ]),
            pilgrimTitle: "Pilgrimage Inclusion",
            ...lineValues("pilgrim", 3, ["Haridwar immersion journey coordination included", "Family travel support for the sacred visit"]),
            buttonLabel: "View Full Details",
            href: "/services/shraddha-sewa",
          },
          {
            image: img("moksha-sankalp-sewa.webp"),
            imageAlt: "A grand temple with lawns and trees under a blue sky",
            plan: "First-Year Complete Plan",
            title: "Moksha Sankalp Sewa",
            subtitle: "From Antim Sanskar to First Annual Shradh",
            days: "Day 1 – Year 1",
            summary: "Our most comprehensive sewa for families seeking full first-year ritual continuity.",
            scopeTitle: "Scope Includes",
            ...pointValues("scope", 6, [
              ["layers", "All Shraddha Sewa services"],
              ["gaya", "Gaya Ji Pind Daan coordination"],
              ["lotus", "Masik Shradh / Tarpan support"],
              ["hourglass", "Shanmashik ritual guidance"],
              ["calendar", "First Annual Shradh / Barsi"],
              ["users-3", "Dedicated family coordinator"],
            ]),
            pilgrimTitle: "Pilgrimage Inclusion",
            ...lineValues("pilgrim", 3, ["Haridwar Asthi Visarjan included", "Gaya Ji pilgrimage coordination included", "Ritual calendar & reminders for the family"]),
            buttonLabel: "View Full Details",
            href: "/services/moksha-sankalp-sewa",
          },
        ],
      },
    }),
    benefits: section({
      name: "Benefits of Pre-Booking",
      fields: {
        title: text(80),
        titleAccent: text(80),
        description: rich(300),
        leftImage: image(),
        leftImageAlt: text(200),
        bottomImage: image(),
        bottomImageAlt: text(200),
      },
      items: {
        label: "Benefits",
        addLabel: "Add Benefit",
        min: 1,
        max: 8,
        fields: {
          image: image(),
          imageAlt: text(200),
          iconName: ICON,
          title: req(60),
          text: rich(160),
        },
      },
      defaults: {
        title: "Benefits of",
        titleAccent: "Pre-Booking",
        description: "A thoughtful decision today brings dignity, clarity and relief for you and your family tomorrow.",
        leftImage: img("benefits-left.webp"),
        leftImageAlt: "Green peepal leaves",
        bottomImage: img("benefits-bottom.webp"),
        bottomImageAlt: "A brass lamp and jasmine flowers beside a river at sunrise, with temples on the bank",
        items: [
          { image: img("benefit-peace.png"), imageAlt: "Peace of mind icon", iconName: "benefit-peace", title: "Peace of Mind", text: "Ensure your\nwishes and traditions\nare honoured\nas planned." },
          { image: img("benefit-family.png"), imageAlt: "Relief for your family icon", iconName: "benefit-family", title: "Relief for\nYour Family", text: "Reduce emotional\nand logistical stress\nduring a difficult\ntime." },
          { image: img("benefit-tradition.png"), imageAlt: "As per your tradition icon", iconName: "benefit-tradition", title: "As per Your\nTradition", text: "Rituals planned\nin accordance with\nyour faith, culture\nand personal wishes." },
          { image: img("benefit-cost.png"), imageAlt: "Cost transparency icon", iconName: "benefit-cost", title: "Cost Transparency", text: "Receive a confirmed\nquotation for your\nselected services." },
          { image: img("benefit-support.png"), imageAlt: "Planned and professional support icon", iconName: "benefit-support", title: "Planned &\nProfessional Support", text: "A dedicated team to\ncoordinate every detail\nwith care and\nsensitivity." },
          { image: img("benefit-secure.png"), imageAlt: "Your wishes stay secure icon", iconName: "benefit-secure", title: "Your Wishes\nStay Secure", text: "Your preferences and\ninstructions are safely\nrecorded and\nreadily accessible." },
        ],
      },
    }),
    nriPlanning: section({
      name: "NRI & Remote Family Coordination",
      fields: {
        eyebrow: text(60),
        title: text(120),
        description: rich(300),
        buttonLabel: text(60),
        buttonHref: link(),
        image: image(),
        imageAlt: text(300),
      },
      items: {
        label: "Cards",
        addLabel: "Add Card",
        min: 1,
        max: 6,
        fields: {
          image: image(),
          imageAlt: text(200),
          iconName: ICON,
          title: req(60),
          ...lineFields("line", 2, 110),
        },
      },
      defaults: {
        eyebrow: "ADVANCE PLANNING",
        title: "NRI & Remote Family\nCoordination",
        description: "Plan a single ritual or a complete journey from Antim Sanskar to the first Barsi, even when your family lives abroad.",
        buttonLabel: "Speak with a Moksha Saathi",
        buttonHref: "/contact-us",
        image: img("advance-planning.webp"),
        imageAlt: "A Moksha Saathi showing a laptop to a couple while taking notes",
        items: [
          { image: img("nri-calendar.png"), imageAlt: "Plan from abroad icon", iconName: "nri-calendar", title: "Plan from Abroad", ...lineValues("line", 2, ["Video consultation across time zones", "Record family customs and preferred dates"]) },
          { image: img("nri-users.png"), imageAlt: "Arrange rituals in India icon", iconName: "nri-users", title: "Arrange Rituals in India", ...lineValues("line", 2, ["Coordinate the Pandit, venue and samagri", "Plan Asthi Visarjan, Terahvi, Shradh and Barsi"]) },
          { image: img("nri-plane.png"), imageAlt: "Coordinate travel icon", iconName: "nri-plane", title: "Coordinate Travel", ...lineValues("line", 2, ["Discuss local transfers and travel timing", "Plan for Pind Daan in Gaya or Haridwar"]) },
          { image: img("nri-chat.png"), imageAlt: "Keep family informed icon", iconName: "nri-chat", title: "Keep Family Informed", ...lineValues("line", 2, ["Nominate one family contact", "Agree how to share confirmations and updates"]) },
        ],
      },
    }),
    howItWorks: section({
      name: "How Pre-Booking Works",
      fields: {
        eyebrow: text(60),
        title: text(80),
        titleAccent: text(80),
        description: rich(300),
        bottomImage: image(),
        bottomImageAlt: text(200),
      },
      items: {
        label: "Steps",
        addLabel: "Add Step",
        min: 1,
        max: 8,
        fields: {
          image: image(),
          imageAlt: text(200),
          iconName: ICON,
          title: req(60),
          badge: text(40),
          text: rich(200),
        },
      },
      defaults: {
        eyebrow: "How Pre-Booking Works",
        title: "A Thoughtful Plan Today,",
        titleAccent: "Peace of Mind for Tomorrow",
        description: "A simple, guided process that helps you plan your final journey in advance, as per your wishes, traditions and family’s needs.",
        bottomImage: img("how-pre-booking-works-bottom.webp"),
        bottomImageAlt: "Temples on a river bank with soft golden waves",
        items: [
          { image: img("how-layers.png"), imageAlt: "Choose your plan icon", iconName: "how-layers", title: "Choose\nYour Plan", badge: "Booking not confirmed", text: "Choose a preferred\nplan. Payment terms\nare shared with\nyour quotation." },
          { image: img("how-consult.png"), imageAlt: "Personal consultation icon", iconName: "how-consult", title: "Personal\nConsultation", badge: "", text: "Our care team\nunderstands your\ntraditions, preferences\nand special wishes\nin detail." },
          { image: img("how-calendar.png"), imageAlt: "Customise your ritual journey icon", iconName: "how-calendar", title: "Customise Your\nRitual Journey", badge: "", text: "Plan key rituals —\nfrom final rites to\nHaridwar, Gaya,\nmonthly observances\nand annual Shradh." },
          { image: img("how-review.png"), imageAlt: "Review and confirm icon", iconName: "how-review", title: "Review &\nConfirm", badge: "Written booking\nconfirmation", text: "Review your quotation\nand payment terms. We\nconfirm your booking in\nwriting once the agreed\nbooking requirements\nare met." },
          { image: img("how-secure.png"), imageAlt: "Secure your preferences icon", iconName: "how-secure", title: "Secure Your\nPreferences", badge: "", text: "Record your details,\nnominate a family\ncontact and keep\nyour wishes safely\nwith us." },
          { image: img("how-activate.png"), imageAlt: "Activate services icon", iconName: "how-activate", title: "Activate\nServices", badge: "Activation on request", text: "When your family\ncontacts us, we activate\nservices under your\nconfirmed plan and\nreview any balance due." },
        ],
      },
    }),
    faqs: section({
      name: "Frequently Asked Questions",
      fields: {
        eyebrow: text(60),
        title: text(80),
        titleAccent: text(80),
        description: rich(300),
        buttonLabel: text(60),
        buttonHref: link(),
        image: image(),
        imageAlt: text(300),
      },
      items: {
        label: "Questions",
        addLabel: "Add Question",
        min: 1,
        max: 20,
        fields: { question: req(140), answer: { ...rich(700), required: true } },
      },
      defaults: {
        eyebrow: "ADVANCE PLANNING",
        title: "Frequently Asked",
        titleAccent: "Questions",
        description: "Find quick answers about pre-booking, services, payment, changes, cancellation and pilgrimage inclusions, and how a Moksha Saathi can support you and your family.",
        buttonLabel: "Speak with a Moksha Saathi",
        buttonHref: "/contact-us",
        image: img("faq-bg.webp"),
        imageAlt: "A smiling Moksha Saathi talking with an elderly couple",
        items: FAQS.map(([question, answer]) => ({ question, answer })),
      },
    }),
  },
});
