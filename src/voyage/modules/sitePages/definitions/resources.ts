import { image, link, page, req, section, text } from "../sitePages.fields";

/**
 * Website "/resources" = the Blog listing page (components/resources/*): hero, the article cards and the
 * "Here to help" block. The article cards themselves are not edited here: they come from the Blog Detail page
 * (Pages & CMS → Blog Detail), one card per article, in that order.
 */
export const resourcesPage = page({
  key: "resources",
  title: "Resources",
  path: "/resources",
  seo: {
    metaTitle: "Blog | Moksha Voyage",
    metaDescription:
      "Explore rituals, advance planning and practical family guidance, explained simply and with care.",
    h1Tag: "Understanding Traditions. Supporting Families.",
    breadcrumbName: "Blog",
  },
  sections: {
    hero: section({
      name: "Hero",
      fields: {
        eyebrow: text(60),
        title: text(150),
        titleAccent: text(60),
        description: text(300),
        buttonLabel: text(60),
        buttonHref: link(),
        image: image(),
        imageAlt: text(200),
      },
      defaults: {
        eyebrow: "OUR BLOG",
        title: "Understanding Traditions.\nSupporting",
        titleAccent: "Families.",
        description: "Explore rituals, advance planning and practical\nfamily guidance—explained simply, with care.",
        buttonLabel: "Explore Articles",
        buttonHref: "#articles",
        image: "/images/resources/blog-hero.jpg",
        imageAlt: "A woman and her father reading together on a tablet",
      },
    }),
    categories: section({
      name: "Categories Strip",
      fields: {},
      items: {
        label: "Categories",
        addLabel: "Add Category",
        max: 6,
        // title = the category name used by the articles (Blog Detail → Category) and by the filter tabs, in this order
        // iconImage (the round gold icon, upload or /images path) wins over iconName (a Flaticon name or a drawn icon)
        fields: { iconName: text(60), iconImage: image(), title: req(80), text: text(160) },
      },
      defaults: {
        items: [
          { iconName: "mv-calendar-check", iconImage: "/images/resources/cat-advance-planning.png", title: "Advance Planning", text: "Guidance for thoughtful\nand timely arrangements." },
          { iconName: "mv-diya", iconImage: "/images/resources/cat-rituals-traditions.png", title: "Rituals & Traditions", text: "Meaning, process and\ncustoms of key rites." },
          { iconName: "mv-family", iconImage: "/images/resources/cat-family-support.png", title: "Family Support", text: "Practical and emotional\nguidance for families." },
          { iconName: "mv-globe-plane", iconImage: "/images/resources/cat-international-guidance.png", title: "International Guidance", text: "Support for families\nacross countries." },
        ],
      },
    }),
    articles: section({
      name: "Articles List",
      fields: {
        eyebrow: text(60),
        title: text(120),
        subtitle: text(200),
        searchPlaceholder: text(60),
        allLabel: text(40),
        readLabel: text(40),
        prevLabel: text(30),
        nextLabel: text(30),
        emptyText: text(120),
      },
      defaults: {
        eyebrow: "READ. UNDERSTAND. PREPARE.",
        title: "Insights for You & Your Family",
        subtitle: "Find helpful guidance on planning, traditions and family care.",
        searchPlaceholder: "Search articles",
        allLabel: "All Articles",
        readLabel: "Read Article",
        prevLabel: "Previous",
        nextLabel: "Next",
        emptyText: "No articles found.",
      },
    }),
    help: section({
      name: "Here to Help",
      fields: {
        eyebrow: text(40),
        title: text(120),
        text: text(300),
        image: image(),
        imageAlt: text(200),
        primaryLabel: text(60),
        primaryHref: link(),
        secondaryLabel: text(60),
        secondaryHref: link(),
        note: text(120),
      },
      items: { label: "Points", addLabel: "Add Point", max: 6, fields: { text: req(120) } },
      defaults: {
        eyebrow: "HERE TO HELP",
        title: "Some questions need\na conversation.",
        text: "If an article leaves you with questions about arrangements,\ntraditions or planning, our team can help you understand the next steps.",
        image: "/images/resources/help-photo.jpg",
        imageAlt: "A Moksha Saathi speaking with a family member",
        primaryLabel: "Speak to a Moksha Saathi",
        primaryHref: "tel:+919220147229",
        secondaryLabel: "Send an Enquiry",
        secondaryHref: "/contact-us",
        note: "For service enquiries: +91 9220147229",
        items: [
          { text: "Clarify service arrangements" },
          { text: "Discuss your family's preferences" },
          { text: "Understand advance-planning options" },
        ],
      },
    }),
  },
});
