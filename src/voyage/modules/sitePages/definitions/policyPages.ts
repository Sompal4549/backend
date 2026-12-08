import { image, link, oneOf, page, PageDef, req, rich, section, text } from "../sitePages.fields";

/**
 * The policy pages (Grievance Redressal, and later Privacy Policy, Terms & Conditions, Refund Policy, Disclaimer …)
 * share one layout on the website (components/policy-page) and so one set of sections and fields here: a new policy
 * page is one `policyPage({...})` with its own content, added to the registry (sitePages.registry.ts) and to the
 * admin's Pages & CMS list (mokshavoyage_admin: lib/cmsPages.ts).
 *
 * Policy sections: each list item is one numbered section (01, 02 … in list order). Its clauses are one rich text
 * field where every paragraph is one clause, numbered 1.1, 1.2 … on the website; bold, italic and links are kept.
 * "On this page" lists the sections by their short name (tocLabel, or the title when it is empty). The contact box
 * (Contact Card section) shows under the first clause of each section set to "Yes".
 */

type Text = Record<string, string>;

export interface PolicyPageContent {
  hero: {
    breadcrumb: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    text: string;
    /** /images/... path in the website's public folder, or a Cloudinary URL */
    backgroundImage: string;
    backgroundImageAlt: string;
  };
  policy: {
    title: string;
    subtitle: string;
    tocTitle: string;
    items: { title: string; tocLabel: string; clauses: string; showContactBox: "Yes" | "No" }[];
  };
  contact: { cardTitle: string; name: string; role: string; emailLabel: string; email: string; phoneLabel: string; phone: string };
  services: { title: string; items: { label: string; link: string }[] };
  sidePhoto: { photo: string; photoAlt: string; caption: string };
}

/** Rich text for a policy section's clauses: one <p> per clause */
export const clauses = (...paragraphs: string[]) => paragraphs.map((p) => `<p>${p}</p>`).join("");

export const policyPage = ({
  key,
  title,
  path,
  seo,
  content,
}: {
  key: string;
  title: string;
  path: string;
  seo: PageDef["seo"];
  content: PolicyPageContent;
}): PageDef =>
  page({
    key,
    title,
    path,
    seo,
    sections: {
      hero: section({
        name: "Hero",
        fields: {
          breadcrumb: text(120),
          // small gold line above the title
          eyebrow: text(80),
          title: req(120),
          subtitle: text(200),
          text: text(300),
          // the photo behind the hero: subject on the right, a plain light wall on the left for the text
          backgroundImage: image(),
          backgroundImageAlt: text(300),
        },
        defaults: content.hero as Text,
      }),
      policy: section({
        name: "Policy",
        fields: { title: req(150), subtitle: text(300), tocTitle: text(60) },
        items: {
          label: "Policy Sections",
          addLabel: "Add Section",
          min: 1,
          max: 20,
          fields: { title: req(150), tocLabel: text(60), clauses: rich(6000), showContactBox: oneOf(["No", "Yes"]) },
        },
        defaults: { ...content.policy, items: content.policy.items as Text[] },
      }),
      // The navy card in the left column and the box under the chosen policy sections' first clause
      contact: section({
        name: "Contact Card",
        fields: {
          cardTitle: text(60),
          name: req(120),
          role: text(120),
          emailLabel: text(40),
          email: req(200),
          phoneLabel: text(40),
          phone: req(40),
        },
        defaults: content.contact as Text,
      }),
      services: section({
        name: "Our Services (left column)",
        fields: { title: text(80) },
        items: { label: "Service Links", addLabel: "Add Link", max: 10, fields: { label: req(120), link: link() } },
        defaults: { title: content.services.title, items: content.services.items as Text[] },
      }),
      sidePhoto: section({
        name: "Photo (left column)",
        fields: { photo: image(), photoAlt: text(300), caption: text(150) },
        defaults: content.sidePhoto as Text,
      }),
    },
  });
