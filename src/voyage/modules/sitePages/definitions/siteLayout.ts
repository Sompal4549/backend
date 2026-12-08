import { link, oneOf, page, req, section, text } from "../sitePages.fields";

const FOOTER_ICONS = [
  "svc-car",
  "svc-document",
  "svc-temple",
  "svc-box",
  "svc-pandit",
  "svc-plane",
  "svc-care",
  "svc-family",
  "res-ritual",
  "res-knowledge",
  "res-forms",
  "res-privacy",
  "res-terms",
  "res-refund",
  "res-disclaimer",
] as const;

/**
 * The parts every website page shares: contact details, the main menu, social links and the
 * footer (components/layout/*, lib/site.ts). Not a page of its own — it is listed in Pages & CMS
 * so these details are edited in the same place as the pages.
 *
 * The footer is drawn at fixed design positions on laptop / desktop, so its link lists are
 * `fixed` (their labels and links can be changed, items cannot be added).
 */
export const siteLayoutPage = page({
  key: "siteLayout",
  title: "Header, Footer & Contact Details",
  path: "/",
  seo: { breadcrumbName: "Site-wide" },
  sections: {
    contact: section({
      name: "Contact Details (top bar, menus, call & WhatsApp buttons)",
      fields: {
        siteName: req(80),
        tagline: text(150),
        phone: req(40),
        email: req(200),
        // Digits only, with the country code (e.g. 919220147229)
        whatsappNumber: text(20),
        whatsappMessage: text(300),
      },
      defaults: {
        siteName: "Moksha Voyage",
        tagline: "Compassionate support for the final journey",
        phone: "+91 9220147229",
        email: "info@mokshavoyage.in",
        whatsappNumber: "919220147229",
        whatsappMessage: "Hello Moksha Voyage, I need assistance.",
      },
    }),
    navigation: section({
      name: "Main Menu",
      fields: {
        ctaLabel: text(40),
        ctaHref: link(),
      },
      items: {
        label: "Menu Links",
        addLabel: "Add Link",
        max: 12,
        fields: { label: req(40), href: link() },
      },
      defaults: {
        ctaLabel: "Request a Service",
        ctaHref: "/contact-us",
        items: [
          { label: "Home", href: "/" },
          { label: "About Us", href: "/about-us" },
          { label: "Our Services", href: "/services" },
          { label: "International", href: "/international" },
          { label: "Pre-Booking", href: "/pre-booking" },
          { label: "Blog", href: "/resources" },
          { label: "Media", href: "/media" },
          { label: "Career", href: "/careers" },
          { label: "Contact Us", href: "/contact-us" },
          { label: "Volunteer", href: "/volunteer" },
          { label: "Donate", href: "/donate" },
        ],
      },
    }),
    // The download icon before "Request a Service": its menu lists these files (each up to 5 MB, uploaded in the admin).
    // No items = no download icon on the website.
    downloads: section({
      name: "Downloads (header download menu)",
      fields: { title: text(60) },
      items: {
        label: "Downloadable Items",
        addLabel: "Add Item",
        max: 20,
        fields: { name: req(80), file: req(1000) },
      },
      defaults: { title: "Downloads", items: [] },
    }),
    social: section({
      name: "Social Links",
      fields: {},
      items: {
        label: "Social Profiles",
        addLabel: "Add Profile",
        max: 8,
        // iconName: Flaticon name (fi-brands-…) or facebook-f / linkedin-in; color: brand colour of the floating button
        fields: { label: req(40), href: link(), iconName: text(60), color: text(20) },
      },
      defaults: {
        items: [
          { label: "Facebook", href: "https://facebook.com", iconName: "facebook-f", color: "#1877f2" },
          { label: "Instagram", href: "https://instagram.com", iconName: "fi-brands-instagram", color: "#e1306c" },
          { label: "LinkedIn", href: "https://linkedin.com", iconName: "linkedin-in", color: "#0a66c2" },
          { label: "YouTube", href: "https://youtube.com", iconName: "fi-brands-youtube", color: "#ff0000" },
        ],
      },
    }),
    footerEnquiry: section({
      name: "Footer: Enquiry Band",
      fields: { title: text(120), titleAccent: text(80), bookLabel: text(40), bookHref: link(), callLabel: text(30) },
      defaults: {
        title: "Need Assistance or Have a",
        titleAccent: "Service Enquiry?",
        bookLabel: "Book a Consultation",
        bookHref: "/contact-us",
        callLabel: "Call Us",
      },
    }),
    footerBrand: section({
      name: "Footer: Brand",
      fields: { tagline: text(80), brandOfLabel: text(40), companyName: text(80), description: text(400) },
      defaults: {
        tagline: "Honouring Traditions. Supporting Families.",
        brandOfLabel: "A Brand of",
        companyName: "Namo Gange Wellness Pvt. Ltd.",
        description:
          "Moksha Voyage provides compassionate\nand professional assistance for last rites,\nfuneral logistics and related services,\nhelping families fulfil traditions with\ndignity and peace of mind.",
      },
    }),
    footerQuickLinks: section({
      name: "Footer: Quick Links",
      fields: { title: text(40) },
      items: { label: "Links", addLabel: "Add Link", fixed: true, fields: { label: req(40), href: link() } },
      defaults: {
        title: "Quick Links",
        items: [
          { label: "Home", href: "/" },
          { label: "About Us", href: "/about-us" },
          { label: "Our Services", href: "/services" },
          { label: "Service Areas", href: "/service-areas" },
          { label: "How We Help", href: "/#how-it-works" },
          { label: "FAQs", href: "/resources#faqs" },
          { label: "Blogs", href: "/resources" },
          { label: "Contact Us", href: "/contact-us" },
        ],
      },
    }),
    footerServices: section({
      name: "Footer: Our Services",
      fields: { title: text(40) },
      items: { label: "Links", addLabel: "Add Link", fixed: true, fields: { iconName: oneOf(FOOTER_ICONS), label: req(60), href: link() } },
      defaults: {
        title: "Our Services",
        items: [
          { iconName: "svc-car", label: "Transportation Services", href: "/services/transportation-and-repatriation" },
          { iconName: "svc-document", label: "Documentation Support", href: "/services/documentation-legal-assistance" },
          { iconName: "svc-temple", label: "Religious Rituals", href: "/services/religious-rituals-ceremonies" },
          { iconName: "svc-box", label: "Mortuary & Preservation", href: "/services/mortuary-preservation" },
          { iconName: "svc-pandit", label: "Pandit Support", href: "/services/pandit-purohit-support" },
          { iconName: "svc-plane", label: "International Repatriation", href: "/international" },
          { iconName: "svc-care", label: "Family Assistance", href: "/services/family-assistance-coordination" },
          { iconName: "svc-family", label: "Pre-Booking", href: "/pre-booking" },
        ],
      },
    }),
    footerResources: section({
      name: "Footer: Resources",
      fields: { title: text(40) },
      // up to 8 links, like the Quick Links and Our Services columns beside it (the live footer has 7: "Knowledge Centre"
      // was added there before the list was capped at the 6 defaults, and every Footer save then failed)
      items: { label: "Links", addLabel: "Add Link", max: 8, fields: { iconName: oneOf(FOOTER_ICONS), label: req(60), href: link() } },
      defaults: {
        title: "Resources",
        items: [
          { iconName: "res-ritual", label: "Ritual Guidance", href: "/grievance-redressal" },
          { iconName: "res-forms", label: "Forms & Documents", href: "/international#documentation" },
          { iconName: "res-privacy", label: "Privacy Policy", href: "/privacy-policy" },
          { iconName: "res-terms", label: "Terms & Conditions", href: "/terms" },
          { iconName: "res-refund", label: "Refund Policy", href: "/refund-policy" },
          { iconName: "res-disclaimer", label: "Disclaimer", href: "/terms#terms-13" },
        ],
      },
    }),
    footerOffices: section({
      name: "Footer: Our Offices",
      fields: { title: text(40) },
      items: {
        label: "Offices (address: one line per row)",
        addLabel: "Add Office",
        fixed: true,
        fields: { title: req(80), address: text(400) },
      },
      defaults: {
        title: "Our Offices",
        items: [
          { title: "Head Office – Delhi-NCR, India", address: "Namo Gange Wellness Pvt. Ltd.\nPlot No. 12/29, Site II Industrial Area\nMohan Nagar, Ghaziabad – 201007\nUttar Pradesh, India." },
          { title: "Regional Office – Visakhapatnam, India", address: "Namo Gange Wellness Pvt. Ltd.\nDoor No. 36-46-51, 2nd Floor, Main Road\nKancharapalem, Visakhapatnam – 530008\nAndhra Pradesh, India." },
          { title: "Global Office – United Kingdom", address: "Namo Gange Wellness Ltd., 6 Liddel Close\nLuton, Bedfordshire, LU3 1TW\nUnited Kingdom." },
        ],
      },
    }),
    footerBottom: section({
      name: "Footer: Bottom Bar",
      fields: { brandLine: text(120), rightsText: text(80) },
      defaults: { brandLine: "A Brand of Namo Gange Wellness Pvt. Ltd.", rightsText: "All Rights Reserved." },
    }),
  },
});
