import { image, oneOf, page, req, section, text } from "../sitePages.fields";
import { bookingFormSections, LINE_ICONS, SERVICE_PAGE_PATH } from "./servicePages";

/** Website "/services/transportation-and-repatriation" (components/transportation/Hero.tsx). Its icons are drawn in code. */
export const transportationPage = page({
  key: "serviceTransportationAndRepatriation",
  title: "Service – Transportation & Repatriation Services",
  path: SERVICE_PAGE_PATH("transportation-and-repatriation"),
  seo: {
    metaTitle: "Transportation & Repatriation Services | Moksha Voyage",
    metaDescription:
      "Dignified, safe and timely transportation of the deceased within India and across international destinations, with complete coordination, legal support and care for the family.",
    h1Tag: "Transportation & Repatriation Services",
    breadcrumbName: "Transportation & Repatriation",
  },
  sections: {
    hero: section({
      name: "Hero",
      fields: { title: text(150), titleAccent: text(80), text: text(600), image: image(), imageAlt: text(300) },
      defaults: {
        title: "Transportation &\nRepatriation",
        titleAccent: "Services",
        text: "Dignified, safe and timely transportation of the deceased within India and across international destinations, with complete coordination, legal support and care for the family.",
        image: "/images/services/transportation-and-repatriation/moksha_banner_transparent_below_gold_line.webp",
        imageAlt: "Moksha Voyage mortuary van and care advisor",
      },
    }),
    features: section({
      name: "Feature Strip",
      fields: {},
      items: { label: "Features", addLabel: "Add Feature", fixed: true, fields: { title: req(120) } },
      defaults: {
        items: ["Dignified &\nRespectful Handling", "Timely\nArrangements", "Domestic &\nInternational Support", "Complete\nLegal Compliance"].map((title) => ({ title })),
      },
    }),
    cards: section({
      name: "Service Cards",
      fields: {},
      // bullets: one per line
      items: { label: "Cards", addLabel: "Add Card", fixed: true, fields: { title: req(120), subtitle: text(120), image: image(), imageAlt: text(300), bullets: text(1200) } },
      defaults: {
        items: [
          {
            title: "Within India",
            subtitle: "(Domestic Transfer)",
            image: "/images/services/transportation-and-repatriation/India Gate at Golden Hour.webp",
            imageAlt: "India Gate, New Delhi",
            bullets: "From home, hospital or any location\nInter-city transfer with complete care\nFully equipped & hygienic vehicles\nSupport with local permits & formalities",
          },
          {
            title: "International",
            subtitle: "Repatriation",
            image: "/images/services/transportation-and-repatriation/London Skyline with Big Ben and Passport.webp",
            imageAlt: "Big Ben, London",
            bullets: "Repatriation to/from India\nEmbalming (if required) & mortuary coordination\nAirline booking & clearance\nLiaison with international authorities (e.g., UK, USA, Canada, UAE, etc.)",
          },
        ],
      },
    }),
    process: section({
      name: "Process Bar",
      fields: { title: text(80), subtitle: text(150), mapImage: image(), mapImageAlt: text(200) },
      items: { label: "Steps", addLabel: "Add Step", fixed: true, fields: { title: req(120) } },
      defaults: {
        title: "Our Process:",
        subtitle: "Simple, Supportive & Hassle-Free",
        mapImage: "/images/services/transportation-and-repatriation/map.webp",
        mapImageAlt: "World map",
        items: ["Get in Touch", "Arrange &\nPrepare", "Safe\nTransportation", "Final\nCoordination"].map((title) => ({ title })),
      },
    }),
    ...bookingFormSections({
      title: ["Book Transportation &", "Repatriation Service"],
      requirementLabel: "Service Type",
      requirements: [
        { value: "Within India (Domestic Transfer)", lines: ["Within India", "(Domestic Transfer)"] },
        { value: "International Repatriation", lines: ["International", "Repatriation"] },
      ],
      fields: [
        { kind: "text", label: "Pick-up Location" },
        { kind: "text", label: "Destination Location" },
      ],
      detailsPlaceholder: "Additional Details (e.g., embalming, special instructions, etc.)",
      submit: "Book Service",
      headerArt: "/images/service-booking/form-header.webp",
    }),
  },
});

/** Website "/services/travel-and-accommodation" (components/travel-stay) */
export const travelPage = page({
  key: "serviceTravelAndAccommodation",
  title: "Service – Travel & Accommodation",
  path: SERVICE_PAGE_PATH("travel-and-accommodation"),
  seo: {
    metaTitle: "Travel & Accommodation Service | Moksha Voyage",
    metaDescription:
      "End-to-end travel and stay arrangements for families and relatives during the funeral, rituals and memorial ceremonies, with comfort, safety and coordination. Book with Moksha Voyage.",
    h1Tag: "Travel & Accommodation Service",
    breadcrumbName: "Travel & Accommodation",
  },
  sections: {
    hero: section({
      name: "Hero",
      fields: { title: text(150), titleAccent: text(80), text: text(600), image: image(), imageAlt: text(300) },
      defaults: {
        title: "Travel &\nAccommodation",
        titleAccent: "Service",
        text: "End-to-end travel and stay arrangements for families and relatives during the funeral, rituals and memorial ceremonies, with comfort, safety and coordination.",
        image: "/images/services/travel-and-accomodation/top_bg.webp",
        imageAlt: "A family with luggage and a grandmother in a wheelchair at the airport departures hall",
      },
    }),
    features: section({
      name: "Feature Strip",
      fields: {},
      items: { label: "Features", addLabel: "Add Feature", fixed: true, fields: { title: req(120), iconName: oneOf(LINE_ICONS) } },
      defaults: {
        items: [
          { iconName: "plane", title: "Intercity &\nDomestic Travel" },
          { iconName: "bed", title: "Hotel /\nStay Arrangements" },
          { iconName: "car", title: "Local\nTransportation" },
          { iconName: "users-three", title: "Family\nCoordination" },
          { iconName: "calendar-check", title: "Ritual Itinerary\n& Logistics" },
          { iconName: "shield-check", title: "Safe, Comfortable\n& Reliable" },
        ],
      },
    }),
    includes: section({
      name: "What We Arrange",
      fields: { title: text(150), image: image(), imageAlt: text(300) },
      items: { label: "List", addLabel: "Add Line", max: 8, fields: { text: req(200) } },
      defaults: {
        title: "What We Arrange",
        image: "/images/services/travel-and-accomodation/what_we_arrange.webp",
        imageAlt: "A calm hotel room with fresh white flowers, arranged for visiting family members",
        items: [
          "Travel arrangements (air, train or road)",
          "Hotel and accommodation booking",
          "Local transport for rituals and ceremonies",
          "Group and family travel coordination",
          "Special assistance for senior citizens",
          "Flexible options as per family requirements",
        ].map((t) => ({ text: t })),
      },
    }),
    includesSide: section({
      name: "Suitable For",
      fields: { title: text(150) },
      items: { label: "List", addLabel: "Add Line", max: 8, fields: { text: req(200) } },
      defaults: {
        title: "Suitable For",
        items: ["Cremation Day Travel", "Asthi Visarjan Travel", "Pind Daan & Shradh", "Terahvi (13th Day)", "Barsi (Annual Ceremony)", "Outstation Family Visits"].map((t) => ({ text: t })),
      },
    }),
    process: section({
      name: "Process Bar",
      fields: { title: text(120), ghatsImage: image(), ghatsImageAlt: text(300) },
      items: { label: "Steps", addLabel: "Add Step", fixed: true, fields: { title: req(120), iconName: oneOf(LINE_ICONS) } },
      defaults: {
        title: "Our\nProcess",
        ghatsImage: "/images/services/travel-and-accomodation/stats_right_bg.webp",
        ghatsImageAlt: "Ghats of the Ganga",
        items: [
          { iconName: "support-headset", title: "Share\nYour Requirement" },
          { iconName: "calendar-check", title: "Confirm\nTravel & Stay Plan" },
          { iconName: "car", title: "Arrange\nTransport & Booking" },
          { iconName: "users-three", title: "On-Ground\nCoordination" },
          { iconName: "handshake", title: "Travel & Stay\nSupport" },
        ],
      },
    }),
    bookingForm: section({
      name: "Booking Card",
      fields: { title: text(150), locationLabel: text(120), detailsPlaceholder: text(300), submitLabel: text(60), headerImage: image(), headerImageAlt: text(200) },
      items: { label: "Service Locations", addLabel: "Add Location", max: 30, fields: { title: req(120) } },
      defaults: {
        title: "Book Travel &\nAccommodation Service",
        locationLabel: "Location (City / Area)",
        detailsPlaceholder: "Additional Details (e.g., destination, travel mode preference, hotel category, special assistance, etc.)",
        submitLabel: "Book Service",
        headerImage: "/images/services/travel-and-accomodation/form top bg.webp",
        headerImageAlt: "Hotel on a navy background with a gold wave",
        items: ["Varanasi (Kashi)", "Haridwar", "Prayagraj (Triveni Sangam)", "Rishikesh", "Gaya", "Ujjain", "Delhi NCR", "Other"].map((title) => ({ title })),
      },
    }),
  },
});
