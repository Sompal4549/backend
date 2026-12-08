import { image, link, oneOf, page, req, rich, section, text } from "../sitePages.fields";

/**
 * Website "/terms" (components/terms/*): the Terms & Conditions page. Laid out like the policy pages (Grievance
 * Redressal, ./policyPages.ts) so the admin edits them the same way, plus two parts of its own: the refund table and
 * the three photos of the left column.
 *
 * Terms sections: each list item is one numbered section (01, 02 … in list order, counting only Active ones). Its
 * clauses are one rich text field where every paragraph is one clause, numbered 1.1, 1.2 … on the website; bold,
 * italic and links are kept. "On this page" lists the sections by their short name (tocLabel, or the title when it is
 * empty). An Inactive section is kept in the admin but hidden on the website. The refund table and the contact box
 * (Contact Card) go with the sections set to "Yes" for them, so they move with their section.
 * Pictures are Cloudinary URLs (scripts/seed-assets/terms; npm run seed:terms).
 */

const CLOUDINARY = "https://res.cloudinary.com/dsqgioprw/image/upload/moksha-voyage/terms";

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Rich text for a terms section's clauses: one <p> per clause */
const clauses = (...paragraphs: string[]) => paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");

export const termsPage = page({
  key: "terms",
  title: "Terms & Conditions",
  path: "/terms",
  seo: {
    metaTitle: "Terms & Conditions | Moksha Voyage",
    metaDescription:
      "The terms for Moksha Voyage funeral, last rites, advance planning and international repatriation services: quotations, bookings, payments, cancellations and refunds.",
    h1Tag: "Terms & Conditions",
    breadcrumbName: "Terms & Conditions",
  },
  sections: {
    hero: section({
      name: "Hero",
      fields: {
        breadcrumb: text(120),
        // small gold line above the title
        eyebrow: text(80),
        // the last word is shown in gold
        title: req(120),
        subtitle: text(200),
        text: text(300),
        // the photo on the right of the hero (shown whole; it fades into the white on its left)
        backgroundImage: image(),
        backgroundImageAlt: text(300),
      },
      defaults: {
        breadcrumb: "Terms & Conditions",
        eyebrow: "Clear terms. Shared understanding.",
        title: "Terms & Conditions",
        subtitle: "Clarity and confidence at every step.",
        text: "Understand your booking, services and responsibilities.",
        backgroundImage: `${CLOUDINARY}/hero.webp`,
        backgroundImageAlt: "A Moksha Voyage advisor explaining the service agreement to an elderly couple",
      },
    }),
    policy: section({
      name: "Terms",
      fields: { title: req(150), subtitle: text(300), tocTitle: text(60) },
      items: {
        label: "Terms Sections",
        addLabel: "Add Section",
        min: 1,
        max: 30,
        fields: { title: req(150), tocLabel: text(80), status: oneOf(["Active", "Inactive"]), clauses: rich(8000), showRefundTable: oneOf(["No", "Yes"]), showContactBox: oneOf(["No", "Yes"]) },
      },
      defaults: {
        title: "Terms & Conditions",
        subtitle: "Please read these terms together with your quotation, booking confirmation and the Payment, Cancellation & Refund Policy.",
        tocTitle: "On this page",
        items: [
        {
          title: "About Moksha Voyage & Your Contract",
          tocLabel: "About Moksha Voyage",
          status: "Active",
          clauses: clauses(
            "Moksha Voyage coordinates funeral arrangements, transportation, last rites, post-cremation rituals, advance planning and international repatriation assistance.",
            "India services are contracted through Namo Gange Wellness Pvt. Ltd. UK services are contracted through the separate Namo Gange Wellness Ltd. The responsible legal entity must be named in your quotation, invoice and booking confirmation.",
            "Your confirmed package defines the services we agree to provide. Specific written booking commitments apply alongside these terms; statutory consumer rights remain unaffected.",
          ),
          showRefundTable: "No",
          showContactBox: "No",
        },
        {
          title: "Quotations & Booking Confirmation",
          tocLabel: "Quotations & Booking",
          status: "Active",
          clauses: clauses(
            "An enquiry or preliminary discussion does not confirm a booking. Our team checks your service requirements, location, preferred timing and availability before issuing a quotation.",
            "The quotation must state the beneficiary, service location, inclusions, exclusions, agreed price, applicable taxes and payment requirements. Ritual preferences and special arrangements should be recorded before acceptance.",
            "Booking is confirmed after you accept the quotation, meet the applicable payment requirements and receive our written confirmation by email, WhatsApp or booking document.",
            "Additional services, changes or substitutions involving extra cost require the authorised representative’s approval. They are not automatically included in the original package.",
          ),
          showRefundTable: "No",
          showContactBox: "No",
        },
        {
          title: "Payment Requirements",
          tocLabel: "Payments",
          status: "Active",
          clauses: clauses(
            "Regular service bookings require 100% advance payment after quotation acceptance, directly to the designated bank account of the contracting company. An enquiry alone creates no payment obligation.",
            "India advance-planning packages may be paid through 6–12 interest-free installments. The booking confirmation records the selected schedule, installment amounts and due dates.",
            "Payment receipts will identify the booking. Please verify account instructions with our official team before transferring funds. Additional approved services will be separately quoted.",
          ),
          showRefundTable: "No",
          showContactBox: "No",
        },
        {
          title: "Advance Planning & Installment Waiver",
          tocLabel: "Advance Planning & Installments",
          status: "Active",
          clauses: clauses(
            "The booking records the named beneficiary, selected package, service city, family contact and preferences. Coverage is limited to the services expressly included in the confirmed package.",
            "For every India pre-booking package, if the named beneficiary passes away before completing the agreed installments, we will provide the confirmed services and waive the outstanding installments. Optional additions requested later are separately chargeable.",
            "The family must contact our team and provide the beneficiary and booking details, evidence of death and reasonable documents needed to arrange the services. These are service-activation requirements, not new exclusions from the waiver.",
            "A missed installment triggers a written reminder and a 30-day grace period. It does not automatically cancel the booking or remove the agreed death-related installment waiver.",
            "Nominee or family-contact changes are free. Changes to the beneficiary, city or package require written confirmation of feasibility and any price difference. UK advance-planning arrangements require separately confirmed applicable terms.",
          ),
          showRefundTable: "No",
          showContactBox: "No",
        },
        {
          title: "Family Authority & Instructions",
          tocLabel: "Family Authority",
          status: "Active",
          clauses: clauses(
            "The booking person must be at least 18 and authorised to request the services. The family must nominate one representative to approve arrangements and provide instructions.",
            "Please provide accurate beneficiary details, documents and religious preferences. Tell our team promptly about any changes that may affect delivery.",
            "If instructions conflict or legal authority is unclear, affected arrangements may be paused while clarification is obtained. We will explain what is needed and assist with the next steps.",
          ),
          showRefundTable: "No",
          showContactBox: "No",
        },
        {
          title: "Service Delivery & Religious Traditions",
          tocLabel: "Service Delivery & Traditions",
          status: "Active",
          clauses: clauses(
            "Services follow the confirmed quotation and recorded family preferences. Rituals, locations, timing and materials should be agreed before confirmation wherever possible.",
            "Transportation, priests, crematoria, equipment and other services may involve service partners. Their involvement does not remove our contractual responsibilities or your statutory rights.",
            "Material substitutions and additional charges require approval. We do not guarantee religious or spiritual outcomes.",
          ),
          showRefundTable: "No",
          showContactBox: "No",
        },
        {
          title: "International Repatriation",
          tocLabel: "International Repatriation",
          status: "Active",
          clauses: clauses(
            "The quotation identifies the route, responsible company, scope, estimated costs and services at departure and arrival.",
            "Arrangements depend on documents, government and consular permissions, airline acceptance and receiving-country procedures. Timelines are estimates unless expressly confirmed otherwise.",
            "We will explain additional third-party costs and obtain approval. before commitment wherever practicable. Overseas partners and the contracting entity will be identified in the booking documents.",
          ),
          showRefundTable: "No",
          showContactBox: "No",
        },
        {
          title: "Cancellation, Rescheduling & Refunds",
          tocLabel: "Cancellations & Refunds",
          status: "Active",
          clauses: clauses(
            "Send cancellation requests through the official contact channels shown in your booking. For scheduled services, notice is measured from receipt of the request to the confirmed service start time.",
            "For pre-bookings cancelled before death or service activation: within 30 days of confirmation, a full refund applies if no service has started; after 30 days, 10% of the amount paid is deducted.",
            "Where services have already been used, their agreed booking value is deducted first, followed by 10% of the remaining amount paid. Future installments are not payable merely because of cancellation.",
            "A non-refundable vendor commitment is deductible only if disclosed and accepted in writing before booking. Evidence will be provided and the same cost will not be deducted twice.",
            "After the beneficiary’s death, the regular-service cancellation schedule applies to amounts paid for the cancelled scheduled service. Waived future installments will not be recovered.",
            "Rescheduling depends on availability; any cost difference requires approval. Approved refunds are processed within 7–10 working days, subject to any shorter legal requirement.",
            "The detailed Payment, Cancellation & Refund Policy forms part of the booking. Company cancellations, non-delivery, deficient services and duplicate payments are handled separately with applicable consumer protections; customer-cancellation deductions do not automatically apply.",
          ),
          showRefundTable: "Yes",
          showContactBox: "No",
        },
        {
          title: "Delays & Unforeseen Events",
          tocLabel: "Delays & Unforeseen Events",
          status: "Active",
          clauses: clauses(
            "Traffic restrictions, severe weather, public emergencies, authority decisions, airline disruptions and similar events may affect confirmed arrangements. Estimated times are not guaranteed unless expressly confirmed in writing.",
            "We will notify the authorised representative promptly, explain the impact and discuss reasonable alternatives. Material service changes and additional charges require approval.",
            "If an agreed service cannot be provided, we will explain the available alternatives and refund entitlement. An unforeseen event does not automatically remove your statutory rights or our responsibilities.",
          ),
          showRefundTable: "No",
          showContactBox: "No",
        },
        {
          title: "Privacy, Documents & Consent",
          tocLabel: "Privacy & Consent",
          status: "Active",
          clauses: clauses(
            "We use booking details, family contacts and necessary documents to respond to enquiries, coordinate agreed services, process payments and meet applicable legal requirements, as described in our Privacy Policy.",
            "Relevant information may be shared with authorised service partners, airlines, hospitals, crematoria or authorities where necessary for the agreed service. Please provide only information you are authorised to share.",
            "Service authorisation does not permit publicity. Publishing identifiable family photographs, videos or testimonials requires separate permission. Promotional communication consent is separate from essential booking updates.",
            "For privacy enquiries or requests relating to your information, contact the responsible entity through the details in our Privacy Policy.",
          ),
          showRefundTable: "No",
          showContactBox: "Yes",
        },
        {
          title: "Complaints & Consumer Rights",
          tocLabel: "Complaints & Consumer Rights",
          status: "Active",
          clauses: clauses(
            "Please provide your booking reference, contact details, a description of the issue and the resolution requested. Our Grievance Redressal page explains how to submit and escalate a complaint.",
            "We will acknowledge complaints within 48 hours and aim to resolve them within one month, or sooner where applicable law requires. If further information is needed, we will explain the next steps.",
            "Nothing in these terms excludes liability or restricts remedies that cannot lawfully be excluded. You retain access to competent consumer authorities, regulators and courts.",
            "The law applicable to the booking depends on the contracting entity, service location and mandatory consumer protections. These terms do not require you to surrender statutory jurisdiction or remedies.",
          ),
          showRefundTable: "No",
          showContactBox: "No",
        },
        {
          title: "Updates & Booking Records",
          tocLabel: "Updates to These Terms",
          status: "Active",
          clauses: clauses(
            "Updated terms will display a revised effective date. Changes will not retrospectively alter confirmed bookings without agreement, except where required by law.",
            "Keep your quotation, accepted terms, booking confirmation, payment receipts and approved changes. Ask our team to clarify any inconsistency before confirming further instructions.",
            "These terms operate alongside your confirmed booking and linked policies. No provision overrides mandatory legal rights.",
          ),
          showRefundTable: "No",
          showContactBox: "No",
        },
        {
          title: "Service Disclaimer",
          tocLabel: "Service Disclaimer",
          status: "Active",
          clauses: clauses(
            "Website content provides general information about our services. The accepted quotation and written booking confirmation define your agreed service scope, inclusions, exclusions and commitments.",
            "Ritual arrangements follow the family’s recorded preferences and traditions, subject to lawful requirements and practical availability. We do not promise any religious or spiritual outcome.",
            "Repatriation, transportation and other arrangements may depend on government or consular permissions, airline acceptance, third-party schedules and local availability. Timelines are estimates unless expressly confirmed otherwise.",
            "Documentation guidance and practical assistance are not a substitute for advice from a qualified legal or medical professional. Official decisions and permissions remain with the competent authorities.",
            "This disclaimer does not exclude responsibility for our own acts or omissions, reduce confirmed service commitments, or restrict any liability, refund entitlement or consumer right that cannot lawfully be excluded.",
          ),
          showRefundTable: "No",
          showContactBox: "No",
        },
        ],
      },
    }),
    // shown in the terms sections set to "Show Refund Table: Yes", after clause `afterClause` (empty = at the end)
    refundTable: section({
      name: "Refund Table",
      fields: { afterClause: text(3), title: text(120), noticeHeading: text(60), deductionHeading: text(60), refundHeading: text(60) },
      items: { label: "Rows", addLabel: "Add Row", max: 10, fields: { notice: req(80), deduction: req(30), refund: req(30) } },
      defaults: {
        afterClause: "1",
        title: "Regular services — customer cancellation",
        noticeHeading: "Notice before service",
        deductionHeading: "Deduction",
        refundHeading: "Refund",
        items: [
          { notice: "48 hours or more", deduction: "25%", refund: "75%" },
          { notice: "24 to less than 48 hours", deduction: "50%", refund: "50%" },
          { notice: "Less than 24 hours", deduction: "100%", refund: "Nil" },
        ],
      },
    }),
    // The navy card in the left column ("cardTitle") and the box in the sections set to "Yes" ("boxTitle")
    contact: section({
      name: "Contact Card",
      fields: { cardTitle: text(60), boxTitle: text(60), name: req(120), role: text(120), email: req(200), phone: req(40) },
      defaults: {
        cardTitle: "Need clarification?",
        boxTitle: "Grievance Contact",
        name: "Vijay Sharma",
        role: "Director",
        email: "vijay@namogangewellness.com",
        phone: "+91 9654900525",
      },
    }),
    services: section({
      name: "Our Services (left column)",
      fields: { title: text(80) },
      items: { label: "Service Links", addLabel: "Add Link", max: 10, fields: { label: req(120), link: link() } },
      defaults: {
        title: "Our Services",
        items: [
          { label: "Funeral & Last Rites", link: "/services/cremation-antim-sanskar" },
          { label: "Body Transportation", link: "/services/transportation-and-repatriation" },
          { label: "Asthi Visarjan & Rituals", link: "/services/asthi-visarjan" },
          { label: "International Repatriation", link: "/international" },
          { label: "Pre-Booking & Advance Planning", link: "/pre-booking" },
        ],
      },
    }),
    sidePhotos: section({
      name: "Photos (left column)",
      fields: {},
      // the photo shown while the reader is in sections 01–04, 05–08 and 09 onwards
      items: { label: "Photos (sections 01–04, 05–08, 09 onwards)", addLabel: "Add Photo", fixed: true, fields: { photo: image(), photoAlt: text(300) } },
      defaults: {
        items: [
          { photo: `${CLOUDINARY}/side-family-1.webp`, photoAlt: "A Moksha Voyage advisor going through the paperwork with an elderly couple and their son" },
          { photo: `${CLOUDINARY}/side-family-2.webp`, photoAlt: "A Moksha Voyage advisor sharing the service agreement with a family" },
          { photo: `${CLOUDINARY}/side-family-3.webp`, photoAlt: "A Moksha Voyage advisor going through the booking documents with a couple" },
        ],
      },
    }),
  },
});
