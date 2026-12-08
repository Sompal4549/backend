import { image, link, page, PageDef, req, section, text } from "../sitePages.fields";
import { AUTHOR, UPDATED, type BlogDetailSeed } from "./blog/types";
import { EMERGENCY_ARTICLES } from "./blog/emergency";
import { COST_DOCUMENT_ARTICLES } from "./blog/costDocuments";
import { RITUAL_ARTICLES } from "./blog/rituals";
import { UK_NRI_ARTICLES } from "./blog/ukNri";
import { PLANNING_FAMILY_ARTICLES } from "./blog/planningFamily";

/**
 * Blog Detail (website /blog/<slug>, components/blog-detail/BlogDetail): ONE Pages & CMS page, "Blog Detail", holding every article
 * as a list item, all shown with the same layout. Adding an article = "Add Article" in the admin; its Slug is the
 * address (/blog/<slug>). The Steps / Checklist / Services / Related fields are plain text:
 *   cardText / cardImage  the article's card on the Resources page (website /resources)
 *   steps      blocks separated by a blank line: first line = heading, the lines after it = the text
 *   checklist  one line per tick
 *   services   one line per link:  Title | /link
 *   related    one line per article to show under "Continue Reading": its slug
 */

const NOTE_BOOKING = "General guidance only. Individual arrangements depend on the confirmed booking and family preferences.";

const S = {
  planning: ["Advance Planning", "/services/pre-planning-assistance"],
  funeral: ["Funeral Arrangements", "/services/cremation-antim-sanskar"],
  ritual: ["Ritual Coordination", "/services/religious-rituals-ceremonies"],
  domestic: ["Domestic Arrangements", "/services/transportation-and-repatriation"],
  family: ["Family Support & Guidance", "/services/family-assistance-coordination"],
  execution: ["Service Planning & Execution", "/services"],
  domesticRepatriation: ["Domestic Repatriation", "/services/transportation-and-repatriation"],
  international: ["International Repatriation", "/services/international-repatriation"],
  documents: ["Documentation Support", "/services/documentation-legal-assistance"],
  airport: ["Airport & Arrival Coordination", "/international"],
} satisfies Record<string, [string, string]>;

const ORIGINAL_ARTICLES: BlogDetailSeed[] = [
  {
    slug: "what-to-consider-before-planning-ahead",
    category: "Advance Planning",
    title: "What to Consider Before Planning Ahead",
    subtitle: "A practical guide to recording your preferences and helping your family prepare with clarity.",
    readTime: "6 min read",
    imageAlt: "A family talking together about planning ahead",
    metaTitle: "What to Consider Before Funeral Pre-Planning | Moksha Voyage",
    metaDescription: "Practical guide to funeral pre-planning in India: record wishes, choose rituals, appoint a representative and review written terms. +91 9220147229.",
    shortAnswer:
      "Start funeral pre-planning by writing down your location, cremation and ritual preferences, nominating one trusted family representative, and confirming all inclusions and exclusions in a written quotation. Revisit your notes whenever your address or family contacts change.",
    intro:
      "Planning ahead can give your family a clearer understanding of your preferences. Start with a conversation, record what matters to you and ask questions before confirming any arrangements.",
    steps: [
      ["Start with your wishes", "Consider your preferred location, religious customs and the people you would want involved. Share these preferences with someone you trust."],
      ["Decide what you want to plan", "You may wish to discuss funeral arrangements, transportation or individual rituals such as Asthi Visarjan, Pind Daan, Terahvi, Shradh and Barsi. Confirm each inclusion in writing."],
      ["Choose a family representative", "Nominate a trusted person to communicate with the service team. Keep their contact details current and tell them where your records are stored."],
      ["Understand the written quotation", "Ask about service locations, inclusions, exclusions, payment schedules, cancellation terms and changes. Keep the accepted quotation and confirmation together."],
      ["Review your plan when circumstances change", "Revisit your preferences when your location, family contacts or requirements change. Request written confirmation of any agreed update."],
    ],
    checklistTitle: "Before you confirm",
    checklist: ["Record your preferences", "Discuss them with your family", "Read the service terms", "Keep booking records accessible"],
    note: NOTE_BOOKING,
    chatText: "Ask Moksha Saathi about services and planning.",
    services: [S.planning, S.funeral, S.ritual],
    related: ["asthi-visarjan-preparing-for-the-journey", "questions-to-ask-before-booking", "uk-india-repatriation-where-to-begin"],
    faqs: [
      ["What should I include when pre-planning last rites?", "Note your preferred city or ghat, wood or electric cremation choice, ritual traditions (Asthi Visarjan, Terahvi, Shradh) and one trusted family contact."],
      ["Should pre-planning preferences be shared with family?", "Yes. Tell at least one trusted family member where your written plan and contact details are kept so there is no confusion later."],
      ["Can I update my pre-planned preferences later?", "Yes. Review your plan whenever your residence, contact numbers or preferences change and keep the updated confirmation in writing."],
      ["How does Moksha Voyage support advance planning?", "Our team helps record your wishes and shares a clear written scope of services. Call +91 9220147229 or visit /pre-booking."],
    ],
  },
  {
    slug: "asthi-visarjan-preparing-for-the-journey",
    category: "Rituals & Traditions",
    title: "Asthi Visarjan: Preparing for the Journey",
    subtitle: "A helpful guide to plan an Asthi Visarjan respectfully, with practical steps for a smooth and meaningful journey.",
    readTime: "6 min read",
    imageAlt: "A priest guiding a family on the ghats of Varanasi",
    metaTitle: "Asthi Visarjan: How to Prepare & Plan | Moksha Voyage",
    metaDescription: "Step-by-step guide to preparing for Asthi Visarjan at Garhmukteshwar, Haridwar or Ganga ghats: priest, travel, documents and family coordination.",
    shortAnswer:
      "Prepare for Asthi Visarjan by confirming your family tradition, choosing the sacred river location (such as Garhmukteshwar, Haridwar or Prayagraj), coordinating with a pandit in advance, and carrying the cremation receipt and ID proofs for travel.",
    intro:
      "Asthi Visarjan is a customary practice in many Indian families to offer respects and a sense of closure. This guide shares simple, practical steps to help you prepare for the journey with clarity and togetherness.",
    steps: [
      ["Understanding family traditions", "Practices for Asthi Visarjan vary by family, region and tradition. Speak with your family members to understand the customs you wish to follow and the way you would like to observe them."],
      ["Choosing the location", "Many families choose a sacred river, such as the Ganga, or a place that holds personal or spiritual significance. Consider what feels appropriate for your family, keeping in mind travel, comfort and the season."],
      ["Discussing arrangements with a priest", "A priest can guide you on the sequence of the rituals and help you plan according to your family's tradition. It is helpful to have a clear discussion in advance so you know what to expect at the location."],
      ["Preparing travel and necessary paperwork", "Plan the journey for the family members who will be attending, including travel, stay and local transport at the destination. Keep important booking details and personal identification documents handy for a smoother trip."],
      ["Coordinating the day with your family", "Be on the same page about the timing, meeting point and roles for the day, such as carrying the ashes, offerings and other items your family may choose. A simple plan and open communication can help the ceremony feel calm and respectful."],
    ],
    checklistTitle: "Practical checklist",
    checklist: [
      "Discuss and confirm your family's traditional approach",
      "Finalise the location and travel plan",
      "Speak with a priest and understand the ritual sequence",
      "Keep booking details and key travel documents handy",
    ],
    note: "General guidance only. Practices vary by family, region and tradition.",
    chatText: "Ask Moksha Saathi about rituals, travel and planning.",
    services: [S.ritual, S.planning, S.domestic],
    related: ["what-to-consider-before-planning-ahead", "uk-india-repatriation-where-to-begin", "supporting-a-family-after-bereavement"],
    faqs: [
      ["Which sacred places are closest to Delhi NCR for Asthi Visarjan?", "Garhmukteshwar (Hapur) and Haridwar are the most commonly chosen Ganga ghats for families from Ghaziabad, Noida and Delhi NCR."],
      ["What documents should we carry for Asthi Visarjan travel?", "Keep the cremation certificate or ghat parchi, ID proof of the attending family member, and any flight/cargo letters if travelling from abroad."],
      ["Should we book a pandit before reaching the ghat?", "Yes, coordinating with a pandit beforehand ensures the right samagri, sankalp and smooth timing without waiting at the ghat."],
      ["Does Moksha Voyage arrange travel, kalash and pandit together?", "Yes, our team coordinates vehicle, pandit, samagri and ghat support. Call +91 9220147229."],
    ],
  },
  {
    slug: "uk-india-repatriation-where-to-begin",
    category: "International Guidance",
    title: "UK–India Repatriation: Where to Begin",
    subtitle: "A practical introduction to the key steps, coordination and travel considerations for a repatriation from the UK to India.",
    readTime: "7 min read",
    imageAlt: "A family speaking with a repatriation coordinator",
    metaTitle: "UK to India Repatriation: Where to Begin | Moksha Voyage",
    metaDescription: "Step-by-step introduction to UK to India body repatriation: appointing a representative, documents, airline cargo and arrival last rites. +91 9220147229.",
    shortAnswer:
      "Begin UK to India repatriation by contacting a coordinator who handles both UK and India sides, appointing one authorised family representative, requesting a case-specific document checklist, and confirming airline cargo and Indian airport arrival arrangements.",
    intro:
      "If you need to arrange a repatriation from the UK to India, it helps to start with a clear understanding of the process and the people involved. This guide outlines the key steps, coordination points and practical considerations to help you get started, with the understanding that requirements vary by route and circumstances and are confirmed by the relevant authorities.",
    steps: [
      ["Contact a coordinator and identify the route", "Begin by speaking with a Moksha Voyage coordinator who can understand your situation and discuss the most suitable repatriation route from the UK to India. The coordinator will explain the overall process, key steps and local coordination involved."],
      ["Confirm the authorised family representative", "Identify a family representative who can coordinate with the team, share necessary information and make decisions on behalf of the family. Having one main point of contact helps keep communication clear and timely."],
      ["Request a case-specific document checklist", "Ask the coordinator for a document checklist tailored to your situation, route and circumstances. Requirements vary by route and individual cases, and the relevant authorities will confirm what is needed."],
      ["Understand airline and authority coordination", "Your coordinator will help liaise with the airline and relevant authorities for the repatriation from the UK to India. This includes understanding their processes, required clearances and any specific conditions that may apply in your case."],
      ["Confirm arrival arrangements and costs", "Discuss the arrival process in India, including coordination at the airport and onward arrangements as needed. The coordinator can also outline the expected cost components and help you understand them clearly, without any assurance of a fixed amount."],
    ],
    checklistTitle: "Practical checklist",
    checklist: [
      "Speak with a coordinator and understand the process",
      "Agree the family representative for communication",
      "Request a case-specific document checklist",
      "Discuss arrival arrangements and cost components",
    ],
    note: "General guidance only. Requirements, processes and arrangements vary by route and circumstances, and are confirmed by the relevant authorities.",
    chatText: "Ask Moksha Saathi about services and planning.",
    services: [S.international, S.documents, S.airport],
    related: ["what-to-consider-before-planning-ahead", "asthi-visarjan-preparing-for-the-journey", "questions-to-ask-before-booking"],
    faqs: [
      ["What is the first step in UK to India repatriation?", "Contact a repatriation coordinator immediately and appoint one authorised family member to manage documents and approvals."],
      ["What documents are typically required from the UK?", "Certified death certificate, coroner clearance (if applicable), embalming certificate, passport, airline cargo forms and Indian High Commission clearance."],
      ["Who receives the mortal remains at the Indian airport?", "Our India coordination team assists with customs clearance, airport handover and onward hearse transport to the family home or ghat."],
      ["Can Hindu last rites be arranged immediately after arrival?", "Yes, we coordinate pandit, samagri and cremation ground arrangements in India before the flight lands."],
    ],
  },
  {
    slug: "supporting-a-family-after-bereavement",
    category: "Family Support",
    title: "Supporting a Family After Bereavement",
    subtitle: "Simple, practical ways to stand by a family after a loss with care, respect and sensitivity.",
    readTime: "5 min read",
    imageAlt: "A woman comforting an older relative over a cup of tea",
    metaTitle: "Supporting a Family After Bereavement | Moksha Voyage",
    metaDescription: "Practical ways to support a bereaved family in India: listening with patience, handling daily errands, respecting rituals and following up later.",
    shortAnswer:
      "Support a bereaved family by listening without rushing, taking over specific practical chores (meals, calls, errands), respecting their ritual preferences, coordinating through one contact person, and checking in gently in the weeks after the ceremony.",
    intro:
      "Being there for a family after a bereavement can make a real difference. Thoughtful, practical support helps them manage immediate needs, handle arrangements and feel less alone during a difficult time.",
    steps: [
      ["Listen without rushing", "Give the family space to talk and share what they need. Be patient, attentive and present, even if they prefer to speak little."],
      ["Offer specific practical help", "Support with everyday tasks such as arranging meals, receiving visitors, managing calls or handling small errands. Practical help reduces pressure and lets the family focus on what is important to them."],
      ["Respect the family's preferences", "Understand and follow their wishes for rituals, visitors and any other arrangements. Be flexible and avoid making assumptions or giving unsolicited suggestions."],
      ["Coordinate help through one contact", "It helps to have one family member or close relative as the main point of contact. This keeps information clear, avoids confusion and ensures the family's requests are organised."],
      ["Continue support after the ceremonies", "Stay in touch in a considerate way after the main rituals are completed. A simple check-in, assistance with pending tasks or help with practical follow-ups can be meaningful and reassuring."],
    ],
    checklistTitle: "Practical checklist",
    checklist: [
      "Check what kind of help the family needs.",
      "Assist with everyday arrangements and tasks.",
      "Follow their preferences for rituals and visitors.",
      "Stay in touch and offer practical support later.",
    ],
    note: "General guidance only. Individual needs and family preferences may vary.",
    chatText: "Ask Moksha Saathi about services and planning.",
    services: [S.funeral, S.ritual, S.domesticRepatriation],
    related: ["what-to-consider-before-planning-ahead", "asthi-visarjan-preparing-for-the-journey", "uk-india-repatriation-where-to-begin"],
    faqs: [
      ["What practical help matters most right after a loss?", "Handling phone calls, arranging simple sattvik meals, receiving visitors, and coordinating documents or transport so close family can rest."],
      ["Should I ask 'let me know if you need anything' or offer specific tasks?", "Offering specific help—such as bringing food, driving relatives, or handling errands—is far easier for grieving families to accept."],
      ["How long should follow-up support continue?", "Most visitors leave after Terahvi; checking in calmly during the first few months and around Shradh or Barsi means a great deal."],
      ["How can Moksha Voyage reduce logistical stress on the family?", "One dedicated coordinator manages transport, pandit, samagri and rituals end-to-end. Call +91 9220147229."],
    ],
  },
  {
    slug: "planning-rituals-through-the-first-year",
    category: "Rituals & Traditions",
    title: "Planning Rituals Through the First Year",
    subtitle: "A helpful guide to plan key family rituals and remembrance observances in the first year, with clarity and care.",
    readTime: "6 min read",
    imageAlt: "A family discussing rituals with a priest",
    metaTitle: "Planning Hindu Rituals Through the First Year | Moksha Voyage",
    metaDescription: "Guide to first-year Hindu remembrance rituals after death: Asthi Visarjan, Terahvi (13th day), Pitru Paksha Shradh and Barsi planning.",
    shortAnswer:
      "First-year Hindu remembrance typically includes Asthi Visarjan, the 13th-day Terahvi observance, annual lunar Shradh (or Pitru Paksha), and the first death anniversary (Barsi). Confirm exact lunar tithis with your family pandit and record responsibilities early.",
    intro:
      "The first year after a loss can bring many questions about family rituals and remembrance observances. With thoughtful planning and clear communication, families can honour their traditions in a way that feels meaningful and manageable.",
    steps: [
      ["Begin with your family's traditions", "Talk with close family about the customs you wish to follow, including the observances that are important to your family and community. Note any preferences, such as how and where you would like to come together."],
      ["Discuss Terahvi and related observances", "Many families choose to observe a remembrance around the thirteenth day, often called Terahvi, along with other family observances. Discuss a respectful and practical plan with your family, keeping in mind your traditions and circumstances."],
      ["Plan Shradh and remembrance dates", "Some families observe Shradh on specific days, such as the annual lunar remembrance period, while others follow their family's customary approach. It helps to note likely dates in advance, coordinate with family members, and plan the arrangements you may need."],
      ["Consider Barsi arrangements", "The first death anniversary, often called Barsi, is a time many families choose to remember and honour their loved one. You may plan a simple gathering or a family observance, based on what feels appropriate for your traditions and comfort."],
      ["Record responsibilities and review dates", "Make a note of key observances, likely dates, and who will help with each arrangement. Review the plan with your family in advance and revisit it if schedules, locations or preferences change."],
    ],
    checklistTitle: "Practical Checklist",
    checklist: [
      "List the key observances your family wishes to keep",
      "Note tentative dates and preferred arrangements",
      "Confirm who will coordinate each observance",
      "Review and update the plan with your family as needed",
    ],
    note: "General guidance only. Practices and dates vary by family, tradition, and individual preferences.",
    chatText: "Ask Moksha Saathi about services and planning.",
    services: [S.ritual, S.family, S.execution],
    related: ["what-to-consider-before-planning-ahead", "asthi-visarjan-preparing-for-the-journey", "uk-india-repatriation-where-to-begin"],
    faqs: [
      ["What are the main Hindu rituals in the first year after death?", "Common observances include Asthi Visarjan, 10th–13th day ceremonies (Dashkarma and Terahvi), monthly or Pitru Paksha Shradh, and the first-year Barsi."],
      ["How are Terahvi and Barsi dates calculated?", "They follow the Hindu lunar calendar (tithi) rather than only the English calendar date, so confirm exact dates with your pandit."],
      ["Can families abroad join first-year rituals?", "Yes, families abroad can participate through private live streaming or coordinate local pandits through Moksha Voyage."],
      ["Does Moksha Voyage arrange pandit, samagri and Brahmin Bhoj together?", "Yes, Moksha Sankalp Sewa and individual ritual services cover pandit, samagri and sattvik catering."],
    ],
  },
  {
    slug: "questions-to-ask-before-booking",
    category: "Advance Planning",
    title: "Questions to Ask Before Booking",
    subtitle: "Key questions to discuss with the service team so you can book with confidence and clarity.",
    readTime: "5 min read",
    imageAlt: "A family reviewing a quotation with a service coordinator",
    metaTitle: "Questions to Ask Before Booking Funeral Services | Moksha Voyage",
    metaDescription: "Essential questions before booking funeral services in India: inclusions, exclusions, written quotation, payment terms, cancellation and coordinator contact.",
    shortAnswer:
      "Before booking funeral services, ask for a written scope of included items, potential extra charges (like ghat or government fees), payment schedule, change/cancellation rules, and the name and 24x7 phone number of your dedicated coordinator.",
    intro:
      "Booking a service during a difficult time can feel overwhelming. Asking the right questions helps you understand what is included, the costs, the process and the support you will receive.",
    steps: [
      ["Which services are included", "Clarify the exact services covered in the booking, such as arrangements, coordination, documentation support and on-ground assistance. Ask for a written scope of services so everyone has a clear and shared understanding."],
      ["What costs are excluded", "Check if there are any costs that are not part of the quoted amount, such as specific travel, government charges or optional arrangements. Request a clear breakup and confirm the applicable taxes in writing."],
      ["When and how is payment made", "Understand the payment process, including the accepted payment methods and the expected timing of payments. Confirm the payment terms in writing along with the agreed scope and prices."],
      ["How do changes and cancellations work", "Ask about the process if you need to change your plan, dates or arrangements. Understand the cancellation terms, including any applicable charges, and get them in writing before you book."],
      ["Who coordinates the service", "Know your main point of contact who will guide and coordinate the arrangements from booking to completion. Confirm how to reach them and the expected availability for support and updates."],
    ],
    checklistTitle: "Before you book – Checklist",
    checklist: [
      "Get the full scope of services in writing",
      "Confirm prices, taxes and payment terms",
      "Check the expected timing and availability",
      "Read and confirm the cancellation terms",
    ],
    note: NOTE_BOOKING,
    chatText: "Ask Moksha Saathi about services and planning.",
    services: [S.planning, S.funeral, S.ritual],
    related: ["what-to-consider-before-planning-ahead", "asthi-visarjan-preparing-for-the-journey", "uk-india-repatriation-where-to-begin"],
    faqs: [
      ["Why should I ask for a written quotation before booking?", "A written quotation clearly separates included items from government/ghat charges so there are no unexpected costs later."],
      ["What hidden charges should families watch out for?", "Clarify waiting hours, distance limits for hearse vans, freezer box power/pickup charges, and extra samagri or catering headcount."],
      ["Should one person be assigned as coordinator?", "Yes. Having a single 24x7 point of contact keeps communication clear between the hospital, family, pandit and ghat."],
      ["Does Moksha Voyage provide written quotations?", "Yes. Call +91 9220147229 for a clear, itemised quotation before confirming any arrangement."],
    ],
  },
];

/** The first six articles, then the keyword strategy's articles (emergency, cost, documents, rituals, asthi visarjan, UK / NRI, planning, family support) */
export const BLOG_DETAIL_SEEDS: BlogDetailSeed[] = [
  ...ORIGINAL_ARTICLES,
  ...EMERGENCY_ARTICLES,
  ...COST_DOCUMENT_ARTICLES,
  ...RITUAL_ARTICLES,
  ...UK_NRI_ARTICLES,
  ...PLANNING_FAMILY_ARTICLES,
];

const lines = (items: string[]) => items.join("\n");
const heroImage = (slug: string) => `/images/blog/${slug}.jpg`;
const cardImage = (slug: string) => `/images/blog/cards/${slug}.jpg`;

/** The short text and photo of each article's card on the Resources page (website /resources) */
const CARD_TEXT: Record<string, string> = {
  "what-to-consider-before-planning-ahead": "Record your wishes and discuss the arrangements that matter to your family.",
  "asthi-visarjan-preparing-for-the-journey": "Understand family preferences and the practical arrangements to discuss.",
  "uk-india-repatriation-where-to-begin": "An introduction to coordination, documentation and family responsibilities.",
  "supporting-a-family-after-bereavement": "Thoughtful ways to offer practical help, time and a listening ear.",
  "planning-rituals-through-the-first-year": "Discuss Terahvi, Shradh and Barsi according to your family's traditions.",
  "questions-to-ask-before-booking": "Clarify service inclusions, payments, timing and the authorised contact.",
};

const cardText = (a: BlogDetailSeed) => CARD_TEXT[a.slug] ?? (a.subtitle.length <= 200 ? a.subtitle : `${a.subtitle.slice(0, 197).trimEnd()}...`);

const defaultReviewer = (category: string): string => {
  if (/ritual/i.test(category)) return "Pt. Raghavendra Shastri (Vedic Ritual Advisor)";
  if (/document|cost|international/i.test(category)) return "Moksha Voyage Documentation & Repatriation Desk";
  return "Moksha Voyage 24x7 Care & Coordination Team";
};

/** One article as the text fields the admin edits (also used to add the articles a saved Blog page does not have yet) */
export const articleItem = (a: BlogDetailSeed): Record<string, string> => ({
  slug: a.slug,
  category: a.category,
  title: a.title,
  subtitle: a.subtitle,
  author: a.author ?? AUTHOR,
  readTime: a.readTime ?? "",
  image: heroImage(a.photoOf ?? a.slug),
  imageAlt: a.imageAlt,
  cardText: cardText(a),
  cardImage: cardImage(a.photoOf ?? a.slug),
  metaTitle: a.metaTitle ?? "",
  metaDescription: a.metaDescription ?? "",
  shortAnswer: a.shortAnswer ?? "",
  updated: UPDATED,
  reviewedBy: a.reviewedBy ?? defaultReviewer(a.category),
  intro: a.intro,
  steps: a.steps.map(([t, body]) => `${t}\n${body}`).join("\n\n"),
  tableTitle: a.tableTitle ?? "",
  table: (a.table ?? []).join("\n"),
  checklistTitle: a.checklistTitle,
  checklist: lines(a.checklist),
  note: a.note,
  faqs: (a.faqs ?? []).map(([q, ans]) => `${q}\n${ans}`).join("\n\n"),
  chatText: a.chatText,
  services: a.services.map(([t, href]) => `${t} | ${href}`).join("\n"),
  related: lines(a.related),
  status: "published",
  scheduledDate: "",
});

export const blogDetailPage: PageDef = page({
  key: "blogDetail",
  title: "Blog Detail",
  path: `/blog/${BLOG_DETAIL_SEEDS[0].slug}`,
  seo: { h1Tag: "Blog Detail", breadcrumbName: "Blog Detail" },
  sections: {
    articles: section({
      name: "Blog Details",
      fields: {
        tocTitle: text(60),
        chatTitle: text(60),
        chatBadge: text(40),
        chatButton: text(40),
        chatHref: link(),
        servicesTitle: text(60),
        relatedTitle: text(80),
        shareTitle: text(60),
        backLabel: text(60),
        backHref: link(),
      },
      items: {
        label: "Blog Details",
        addLabel: "Add Blog Detail",
        max: 100,
        fields: {
          slug: req(100),
          category: text(60),
          title: req(150),
          subtitle: text(300),
          author: text(80),
          readTime: text(40),
          image: image(),
          imageAlt: text(300),
          cardText: text(200),
          cardImage: image(),
          // search results: the article's own title (50-60 characters) and description (140-155); empty = the title / subtitle
          metaTitle: text(80),
          metaDescription: text(200),
          // "Short answer" straight under the title, and "Last updated" / "Reviewed by" under it (empty = not shown)
          shortAnswer: text(700),
          updated: text(40),
          reviewedBy: text(120),
          intro: text(1200),
          steps: text(12000),
          // an optional comparison table: one row per line, columns separated by " | ", the first row is the header
          tableTitle: text(100),
          table: text(3000),
          checklistTitle: text(100),
          checklist: text(1200),
          note: text(500),
          // "Question" line, then its answer line(s); blocks separated by a blank line (shown as FAQs and written as FAQPage schema)
          faqs: text(6000),
          chatText: text(160),
          services: text(800),
          related: text(600),
          status: text(20),
          scheduledDate: text(40),
        },
      },
      defaults: {
        tocTitle: "On this page",
        chatTitle: "Have a question?",
        chatBadge: "AI Assistant",
        chatButton: "Start a Chat",
        chatHref: "/contact-us",
        servicesTitle: "Related Services",
        relatedTitle: "Continue Reading",
        shareTitle: "Share this article",
        backLabel: "Back to All Articles",
        backHref: "/resources#articles",
        items: BLOG_DETAIL_SEEDS.map(articleItem),
      },
    }),
  },
});
