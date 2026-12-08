import { clauses, policyPage } from "./policyPages";

/** Website "/privacy-policy" (components/privacy-policy/*: hero, the static left column and the scrolling policy), linked
 *  from the footer's "Legal / Privacy Policy". Sections and fields: the shared policy page (./policyPages.ts), edited in
 *  the admin under Pages & CMS → Privacy Policy: Hero, Policy (the numbered sections), Contact Card, Our Services (left
 *  column) and Photo (left column). The texts below are the built-in ones of components/privacy-policy/content.ts. */
export const privacyPolicyPage = policyPage({
  key: "privacyPolicy",
  title: "Privacy Policy",
  path: "/privacy-policy",
  seo: {
    metaTitle: "Privacy Policy | Moksha Voyage",
    metaDescription:
      "Read the Moksha Voyage Privacy Policy. Learn how we collect, protect, and handle personal data with dignity, confidentiality, and statutory compliance.",
    h1Tag: "Privacy Policy",
    breadcrumbName: "Privacy Policy",
  },
  content: {
    hero: {
      breadcrumb: "Privacy Policy",
      eyebrow: "YOUR INFORMATION. OUR RESPONSIBILITY.",
      title: "Privacy Policy",
      subtitle: "Your information, handled with care.",
      text: "Learn how we collect, use and protect the information you share.",
      backgroundImage: "/images/privacy-policy/hero-bg.webp",
      backgroundImageAlt: "A confidential privacy consultation session with the Moksha Voyage team",
    },
    policy: {
      title: "Privacy Policy",
      subtitle: "How we handle the information you share when requesting or receiving our services.",
      tocTitle: "On this page",
      items: [
        {
          title: "Who Handles Your Information",
          tocLabel: "Who Handles Your Information",
          clauses: clauses(
            "This policy explains how personal information is handled in connection with Moksha Voyage enquiries, bookings and services.",
            "India bookings are handled by Namo Gange Wellness Pvt. Ltd. UK bookings are handled by the separate Namo Gange Wellness Ltd. Your quotation and booking confirmation identify the company responsible for your service.",
            "Where information passes between the India and UK entities, the purpose, recipients and applicable safeguards must be explained before the relevant transfer.",
          ),
          showContactBox: "No",
        },
        {
          title: "Information We Collect",
          tocLabel: "Information We Collect",
          clauses: clauses(
            "Enquiries may include your name, telephone number, email address, city, requested service and preferred contact method.",
            "Booking information may include beneficiary details, family representatives, service dates, locations, ritual preferences and instructions necessary to arrange the selected services.",
            "Depending on the service, we may need identity documents, death-related records, permissions, travel documents or repatriation paperwork. We request only documents relevant to the arrangements.",
            "Payment administration may involve invoice details, bank-transfer references and transaction confirmations. Do not send banking passwords, PINs or one-time passwords.",
            "If you provide another person’s information, please ensure you have appropriate authority to share it. Some service records may also identify living family members or representatives.",
          ),
          showContactBox: "No",
        },
        {
          title: "How We Use Information",
          tocLabel: "How We Use Information",
          clauses: clauses(
            "To respond to enquiries, prepare quotations, confirm bookings and communicate with the authorised family representative.",
            "To coordinate transportation, rituals, equipment, documentation and international arrangements included in the confirmed service.",
            "To administer payments and refunds, maintain necessary records, resolve complaints and meet applicable legal requirements.",
            "Consent will be requested where required. We do not treat consent to service coordination as permission for publicity or promotional messages.",
            "Identifiable photographs, videos and testimonials require separate permission before publication.",
          ),
          showContactBox: "No",
        },
        {
          title: "Sharing for Service Coordination",
          tocLabel: "Sharing for Service Coordination",
          clauses: clauses(
            "Relevant details may be shared with staff and service partners involved in the agreed arrangements, including transport providers, priests, crematoria, hospitals, airlines and authorities where necessary.",
            "Sharing must be limited to what the recipient needs for the identified task, with appropriate confidentiality and security arrangements.",
            "Where information is shared between countries or with an overseas partner, applicable transfer requirements and safeguards must be addressed. Consent alone does not replace other legal requirements.",
            "Necessary disclosures may also be made to authorised professional advisers or public authorities where legally required.",
          ),
          showContactBox: "No",
        },
        {
          title: "Storage, Retention & Security",
          tocLabel: "Storage & Security",
          clauses: clauses(
            "Access to personal information should be limited to authorised people who need it for the relevant enquiry, booking, service or legal obligation.",
            "Appropriate access controls, secure document handling and confidentiality arrangements are required. No website, email or messaging service can be guaranteed completely secure.",
            "Records are retained only for the period necessary for their stated purpose, including applicable accounting, legal and complaint-handling requirements. Unnecessary copies should be securely deleted or anonymised.",
            "Contact us for details of retention and storage arrangements applicable to your information. Deletion requests may be subject to records that must lawfully be retained.",
            "If a personal-data incident occurs, we will assess the impact and take required protective, notification and remedial steps under applicable law.",
          ),
          showContactBox: "No",
        },
        {
          title: "Cookies, Analytics & Third-Party Tools",
          tocLabel: "Cookies & Analytics",
          clauses: clauses(
            "Cookies and similar technologies may be used to operate website features and, where enabled, measure website use or support advertising.",
            "Where consent is required for optional analytics or advertising technologies, those technologies should remain inactive until the required permission is given. Visitors should be able to change their choices.",
            "A cookie notice should identify the technologies actually used, their purposes, providers, durations and available controls. Contact us for information about the technologies currently used on this website.",
            "External links and WhatsApp open third-party services with their own privacy practices. Please avoid sending unnecessary identity or financial documents through an initial enquiry.",
          ),
          showContactBox: "No",
        },
        {
          title: "Your Choices & Privacy Requests",
          tocLabel: "Your Choices & Requests",
          clauses: clauses(
            "You may contact us to ask about your information, request corrections or deletion, withdraw consent where applicable, or raise a privacy concern. Available rights depend on the applicable law and circumstances.",
            "Where UK data protection law applies, rights may also include access, restriction, objection and portability where the relevant conditions are met.",
            "We may request proportionate information to verify your identity or authority. We will explain any lawful reason why a request cannot be fully fulfilled and respond within applicable statutory time limits.",
            "Withdrawing optional marketing consent does not prevent essential service updates. Withdrawing consent does not retrospectively invalidate earlier lawful processing.",
            "You may complain to the competent data-protection authority where applicable. UK customers may raise concerns with the Information Commissioner’s Office (ICO).",
          ),
          showContactBox: "No",
        },
        {
          title: "Contact, Responsibilities & Updates",
          tocLabel: "Contact & Policy Updates",
          clauses: clauses(
            "For privacy enquiries, contact:",
            "Your booking identifies the relevant India or UK entity. Contact us for its legal address and applicable local privacy contact.",
            "Policy updates will be displayed on this page. Material changes will be communicated where required.",
          ),
          showContactBox: "Yes",
        },
      ],
    },
    contact: {
      cardTitle: "Privacy enquiries",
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
      photo: "/images/privacy-policy/side-photo.webp",
      photoAlt: "A family reviewing a confidential privacy document with an advisor",
      caption: "Your information, handled with care",
    },
  },
});

