import { image, page, req, section, text } from "../sitePages.fields";

/** Website "/contact-us" (components/contact-us/*) */
export const contactUsPage = page({
  key: "contactUs",
  title: "Contact Us",
  path: "/contact-us",
  seo: {
    metaTitle: "Contact Us | Moksha Voyage",
    metaDescription:
      "Contact Moksha Voyage 24×7 for funeral, last rites and repatriation support. Call, email or send an enquiry, or visit our offices in Delhi-NCR, Visakhapatnam and Luton (UK).",
    h1Tag: "Contact Us",
    breadcrumbName: "Contact Us",
  },
  sections: {
    // The phone / email shown across this page (the Call Us button, the helpline bar and the enquiry form's email)
    contactDetails: section({
      name: "Contact Details",
      fields: { phone: req(40), email: req(200) },
      // phone = the 24×7 helpline, the same number as the header / WhatsApp (siteLayout → contact)
      defaults: { phone: "+91 9220147229", email: "info@mokshavoyage.in" },
    }),
    hero: section({
      name: "Hero",
      fields: {
        eyebrow: text(80),
        title: text(80),
        titleAccent: text(80),
        description: text(300),
        // Line in the middle of the picture (laptop): plain text, then the orange part
        tagline: text(150),
        taglineAccent: text(100),
        callLabel: text(40),
        // small text after the phone number
        callNote: text(40),
        requestLabel: text(60),
        // small line under the button label
        requestNote: text(80),
        // background picture (family at the ghats)
        image: image(),
        imageAlt: text(300),
      },
      items: {
        label: "Feature Bar",
        addLabel: "Add Feature",
        max: 6,
        fields: { iconImage: image(), iconImageAlt: text(200), title: req(80) },
      },
      defaults: {
        eyebrow: "Get in touch",
        title: "Contact",
        titleAccent: "Us",
        description: "Funeral, last rites and repatriation support with care, compassion and dignity.",
        tagline: "A Journey of Respect,\nA",
        taglineAccent: "Promise of Support",
        callLabel: "Call Us",
        callNote: "(24×7)",
        requestLabel: "Request a Service",
        requestNote: "(Send us an enquiry)",
        image: "/images/contact-us/hero-bg.webp",
        imageAlt: "A family sitting together at the ghats of the Ganga at sunrise",
        items: [
          { iconImage: "/images/contact-us/hero-line-handshake.webp", iconImageAlt: "Handshake icon for family support", title: "Family Support" },
          { iconImage: "/images/contact-us/hero-line-lotus.webp", iconImageAlt: "Lotus icon for ritual and cremation assistance", title: "Ritual & Cremation\nAssistance" },
          { iconImage: "/images/contact-us/hero-line-plane.webp", iconImageAlt: "Aeroplane icon for international repatriation", title: "International\nRepatriation" },
          { iconImage: "/images/contact-us/hero-line-headset.webp", iconImageAlt: "Headset icon for 24×7 assistance", title: "24×7\nAssistance" },
        ],
      },
    }),
    getInTouch: section({
      name: "Get in Touch",
      fields: {
        eyebrow: text(80),
        title: text(120),
        titleAccent: text(80),
        description: text(500),
        // laptop and up: the design picture behind the section
        backgroundImage: image(),
        backgroundImageAlt: text(300),
        // phones / tablets: the photo between the text and the form
        mobileImage: image(),
        mobileImageAlt: text(300),
      },
      items: {
        label: "Points",
        addLabel: "Add Point",
        max: 5,
        fields: { iconImage: image(), iconImageAlt: text(200), title: req(120), text: text(300) },
      },
      defaults: {
        eyebrow: "Get in touch",
        title: "We’re Here to",
        titleAccent: "Support You",
        description:
          "Whether you need immediate assistance, guidance on our services, or have any queries, our team is available 24 × 7 to help you and your family with care and respect.",
        backgroundImage: "/images/contact-us/touch-bg.webp",
        backgroundImageAlt: "A young man comforting an elderly man in prayer",
        mobileImage: "/images/contact-us/touch-photo.webp",
        mobileImageAlt: "A young man comforting an elderly man in prayer",
        items: [
          {
            iconImage: "/images/contact-us/touch-icon-care.webp",
            iconImageAlt: "Caring hand holding a heart icon",
            title: "Compassionate Support",
            text: "Guidance at every step, with empathy and care.",
          },
          {
            iconImage: "/images/contact-us/touch-icon-trust.webp",
            iconImageAlt: "Shield with a check mark icon",
            title: "Trusted & Transparent",
            text: "Clear information and ethical practices you can rely on.",
          },
          {
            iconImage: "/images/contact-us/touch-icon-people.webp",
            iconImageAlt: "Group of people icon",
            title: "Local & International Assistance",
            text: "Support across India, the UK and other locations, including repatriation services.",
          },
        ],
      },
    }),
    enquiryForm: section({
      name: "Enquiry Form",
      fields: {
        eyebrow: text(80),
        title: text(120),
        titleAccent: text(80),
        description: text(300),
        // the text shown inside each box until something is typed
        namePlaceholder: text(80),
        phonePlaceholder: text(80),
        emailPlaceholder: text(80),
        servicePlaceholder: text(80),
        messagePlaceholder: text(80),
        buttonLabel: text(60),
        // shown in place of the form, with a tick, once the enquiry is sent
        successTitle: text(120),
        successMessage: text(300),
      },
      // The "Select Service" choices are fixed on the website (components/contact-us/data.ts)
      defaults: {
        eyebrow: "Send us an enquiry",
        title: "Get in Touch with",
        titleAccent: "Us",
        description: "Fill in the form below and our team will get back to you shortly.",
        namePlaceholder: "Your Name *",
        phonePlaceholder: "Phone Number *",
        emailPlaceholder: "Email Address (Optional)",
        servicePlaceholder: "Select Service *",
        messagePlaceholder: "Your Message *",
        buttonLabel: "Send Enquiry",
        successTitle: "Enquiry Sent Successfully!",
        successMessage: "Thank you! Your enquiry has been sent. Our team will get back to you shortly.",
      },
    }),
    helpline: section({
      name: "Helpline, Email & Office Hours Bar",
      // The phone number and email themselves come from Contact Details
      fields: {
        helplineIconImage: image(),
        helplineIconImageAlt: text(200),
        helplineTitle: text(80),
        helplineSubtitle: text(80),
        emailIconImage: image(),
        emailIconImageAlt: text(200),
        emailTitle: text(80),
        hoursIconImage: image(),
        hoursIconImageAlt: text(200),
        hoursTitle: text(80),
        hoursLine1: text(120),
        hoursLine2: text(120),
      },
      defaults: {
        helplineIconImage: "/images/contact-us/info-icon-phone.webp",
        helplineIconImageAlt: "Phone icon",
        helplineTitle: "Call Our Helpline",
        helplineSubtitle: "24 × 7 Support",
        emailIconImage: "/images/contact-us/info-icon-mail.webp",
        emailIconImageAlt: "Envelope icon",
        emailTitle: "Email Us",
        hoursIconImage: "/images/contact-us/info-icon-clock.webp",
        hoursIconImageAlt: "Clock icon",
        hoursTitle: "Office Hours",
        hoursLine1: "Mon – Sat: 9:00 AM – 7:00 PM",
        hoursLine2: "Sun: By Appointment",
      },
    }),
    offices: section({
      name: "Our Offices",
      fields: {
        eyebrow: text(120),
        title: text(150),
        titleAccent: text(120),
        description: text(400),
        // laptop and up: the design picture behind the section
        backgroundImage: image(),
        backgroundImageAlt: text(300),
        // the button on every office card
        buttonLabel: text(60),
        // small line above each office's own numbers ("Office numbers"), so they are not mistaken for the 24×7 helpline
        phonesLabel: text(40),
        mapIconImage: image(),
        mapIconImageAlt: text(200),
        mapTitle: text(120),
        mapDescription: text(300),
        mapImage: image(),
        mapImageAlt: text(300),
      },
      items: {
        label: "Office Cards",
        addLabel: "Add Office",
        max: 6,
        // title: "Head Office – Delhi-NCR" shows as two lines; address: one line per row; phones: separated by commas;
        // mapIframe: the office's map from Google Maps (Share → Embed a map → the <iframe> code, or any Maps link):
        // "Get Directions" opens directions to that place (left empty, it searches Google Maps for the address)
        fields: {
          landmarkImage: image(),
          landmarkImageAlt: text(200),
          title: req(150),
          place: text(120),
          address: text(500),
          phones: text(200),
          email: text(200),
          mapIframe: text(3000),
        },
      },
      defaults: {
        eyebrow: "Our Offices & Global Presence",
        title: "Connecting with You, Across",
        titleAccent: "India & the UK",
        description: "Our offices ensure timely support, coordination and assistance for families in India and internationally.",
        backgroundImage: "/images/contact-us/offices-bg.webp",
        backgroundImageAlt: "The ghats of Varanasi on the Ganga at sunrise",
        buttonLabel: "Get Directions",
        phonesLabel: "Office numbers",
        mapIconImage: "/images/contact-us/presence-globe.webp",
        mapIconImageAlt: "Globe icon",
        mapTitle: "Our Presence on Map",
        mapDescription: "A connected network to support families in India and internationally.",
        mapImage: "/images/contact-us/presence-map.webp",
        mapImageAlt: "Map showing Moksha Voyage offices in London (UK), Delhi-NCR (Ghaziabad) and Visakhapatnam",
        items: [
          {
            title: "Head Office – Delhi-NCR",
            place: "(Ghaziabad, India)",
            address: "Namo Gange Wellness Pvt. Ltd.\nPlot No. 12/29, Site II Industrial Area, Mohan Nagar, Ghaziabad – 201007\nUttar Pradesh, India.",
            phones: "+91 96549 00525, +91 98102 47319",
            email: "info@mokshavoyage.in",
            landmarkImage: "/images/contact-us/office-monument-delhi.webp",
            landmarkImageAlt: "Line drawing of India Gate, New Delhi",
            mapIframe: "",
          },
          {
            title: "Regional Office – Visakhapatnam",
            place: "(Andhra Pradesh, India)",
            address: "Namo Gange Wellness Pvt. Ltd.\nDoor No. 36-46-51, 2nd Floor, Main Road, Kancharapalem, Visakhapatnam – 530008\nAndhra Pradesh, India.",
            phones: "+91 96549 00525",
            email: "info@mokshavoyage.in",
            landmarkImage: "/images/contact-us/office-monument-vizag.webp",
            landmarkImageAlt: "Line drawing of a temple in Visakhapatnam",
            mapIframe: "",
          },
          {
            title: "UK Office – Luton",
            place: "(Bedfordshire, United Kingdom)",
            address: "Namo Gange Wellness Ltd., 6 Liddel Close,\nLuton, Bedfordshire, LU3 1TW,\nUnited Kingdom.",
            phones: "+44 74248 78417",
            email: "info@mokshavoyage.in",
            landmarkImage: "/images/contact-us/office-monument-london.webp",
            landmarkImageAlt: "Line drawing of Tower Bridge, London",
            mapIframe: "",
          },
        ],
      },
    }),
  },
});
