import { clauses, policyPage } from "./policyPages";

/** Website "/grievance-redressal" (components/policy-page + components/grievance-redressal/content.ts), linked from the
 *  footer's "Ritual Guidance". Sections and fields: the shared policy page (./policyPages.ts). */
export const grievanceRedressalPage = policyPage({
  key: "grievanceRedressal",
  title: "Grievance Redressal",
  path: "/grievance-redressal",
  seo: {
    metaTitle: "Grievance Redressal Policy | Moksha Voyage",
    metaDescription:
      "How to raise a concern with Moksha Voyage: our grievance contact, what to include in a complaint, acknowledgement within 48 hours, resolution within one month, escalation and your consumer rights.",
    h1Tag: "Grievance Redressal",
    breadcrumbName: "Grievance Redressal",
  },
  content: {
    hero: {
      breadcrumb: "Grievance Redressal",
      eyebrow: "We are here to listen",
      title: "Grievance Redressal",
      subtitle: "Your concerns deserve thoughtful attention.",
      text: "Share a concern, seek clarification or request a review of your service.",
      backgroundImage: "/images/grievance-redressal/hero.webp",
      backgroundImageAlt: "A Moksha Voyage coordinator listening carefully to an elderly man and taking notes at her desk",
    },
    policy: {
      title: "Grievance Redressal Policy",
      subtitle: "A clear process to raise concerns, receive updates and request further review.",
      tocTitle: "On this page",
      items: [
        {
          title: "Purpose & Scope",
          tocLabel: "Purpose & Scope",
          clauses: clauses(
            "This policy covers concerns about enquiries, bookings, payments, cancellations, refunds, service delivery, staff conduct and service partners involved in Moksha Voyage arrangements.",
            "India bookings are contracted through Namo Gange Wellness Pvt. Ltd.; UK bookings through the separate Namo Gange Wellness Ltd. Your booking identifies the responsible company. Mandatory local complaint procedures and consumer rights take priority.",
          ),
          showContactBox: "No",
        },
        {
          title: "Grievance Contact",
          tocLabel: "Grievance Contact",
          clauses: clauses(
            "Submit your concern to our designated grievance contact:",
            "For an urgent issue affecting a service in progress, contact your assigned coordinator and telephone our grievance contact promptly. You may also send a written record by email.",
          ),
          showContactBox: "Yes",
        },
        {
          title: "How to Submit a Complaint",
          tocLabel: "How to Submit",
          clauses: clauses(
            "Provide your name, contact details, booking reference if available, service date and location, a clear description of the issue and the outcome requested.",
            "Attach relevant quotations, receipts, messages or photographs where helpful. Share only information necessary to review the concern. A missing booking reference does not prevent a complaint.",
            "A family representative may complain on your behalf. We may request reasonable authority before disclosing another person’s booking information. Complaints may be made by email or telephone; telephone complaints will be recorded for follow-up.",
          ),
          showContactBox: "No",
        },
        {
          title: "Review, Updates & Response",
          tocLabel: "Review & Response",
          clauses: clauses(
            "We will acknowledge receipt within 48 hours and provide a complaint reference or other means of tracking the matter.",
            "We will review booking records, speak with the relevant staff or partners and explain any additional information needed. We aim to address urgent ongoing-service issues promptly.",
            "We will redress complaints within one month of receipt, or within a shorter period required by applicable law. Updates and requests for information do not remove statutory deadlines.",
            "The written response will explain our findings, any corrective action or proposed remedy and the next steps. Where a refund is approved, the Payment, Cancellation &amp; Refund Policy applies, subject to statutory requirements.",
          ),
          showContactBox: "No",
        },
        {
          title: "Escalation & External Remedies",
          tocLabel: "Escalation & Remedies",
          clauses: clauses(
            "If dissatisfied, reply with your complaint reference, the points still unresolved and any additional evidence. Request a further management review through the same grievance contact; where practicable, someone not directly involved will review the matter.",
            "Our internal process does not prevent you from approaching competent consumer authorities, regulators, dispute-resolution bodies or courts. You need not surrender statutory rights or remedies.",
            'India consumers may use the National Consumer Helpline at <a href="https://consumerhelpline.gov.in">consumerhelpline.gov.in</a>. UK complaints must follow applicable UK rights and any relevant sector-specific process; any applicable external dispute-resolution route will be identified in the relevant booking terms.',
          ),
          showContactBox: "No",
        },
        {
          title: "Privacy, Records & Policy Updates",
          tocLabel: "Privacy & Records",
          clauses: clauses(
            "Complaint information will be used to investigate, communicate, maintain appropriate records and meet legal requirements. Access and sharing should be limited to those involved in the review, as described in our Privacy Policy.",
            "Raising a complaint will not, by itself, reduce your entitlement to agreed services or statutory remedies.",
            'Updates to this policy will be displayed on this page. Contact details for the responsible company are provided with your booking and on our <a href="/contact-us">Contact Us</a> page.',
          ),
          showContactBox: "No",
        },
      ],
    },
    contact: {
      cardTitle: "Grievance contact",
      name: "Vijay Sharma",
      role: "Director",
      emailLabel: "Email:",
      email: "vijay@namogangewellness.com",
      phoneLabel: "Telephone:",
      phone: "+91 9654900525",
    },
    services: {
      title: "Our Services",
      items: [
        { label: "Funeral & Last Rites", link: "/services/cremation-antim-sanskar" },
        { label: "Body Transportation", link: "/services/transportation-and-repatriation" },
        { label: "Asthi Visarjan & Rituals", link: "/services/asthi-visarjan" },
        { label: "International Repatriation", link: "/services/international-repatriation" },
        { label: "Pre-Booking & Advance Planning", link: "/pre-booking" },
      ],
    },
    sidePhoto: {
      photo: "/images/grievance-redressal/listen.webp",
      photoAlt: "A Moksha Voyage helpline coordinator with a headset, listening to a caller",
      caption: "We are here to listen",
    },
  },
});
