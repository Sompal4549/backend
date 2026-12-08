// Generated from the website's own data files (mokshavoyage_frontend/components/**/data*.ts, content.ts) so the
// seeded content is what the site shows today. Images are /images/... paths in the website's public folder.
// After the first seed the live content is edited in the admin (Pages & CMS); this file is only the starting point.
/* eslint-disable */
import type { ServicePageSeed } from "./servicePages";

export const SERVICE_PAGE_CONTENT: ServicePageSeed[] = [
  {
    "key": "serviceAsthiVisarjan",
    "slug": "asthi-visarjan",
    "template": "booking",
    "title": "Asthi Sanchayan & Visarjan Services",
    "description": "Respectful Asthi Sanchayan (collection of ashes) and Asthi Visarjan (sacred immersion) as per Vedic traditions, with travel, ritual materials and Pandit ji guidance at Varanasi, Haridwar, Prayagraj, Rishikesh and more.",
    "content": {
      "slug": "asthi-visarjan",
      "schema": {
        "name": "Asthi Sanchayan & Visarjan Services",
        "serviceType": "Asthi Sanchayan and Asthi Visarjan (collection and immersion of ashes)"
      },
      "hero": {
        "titleLines": [
          "Asthi Sanchayan &",
          "Visarjan"
        ],
        "titleAccent": "Services",
        "text": "Complete support for the respectful collection (Asthi Sanchayan) and sacred immersion (Visarjan) of ashes, as per Vedic traditions, with travel, rituals and priest guidance.",
        "photo": "/images/asthi-visarjan/hero.webp",
        "photoAlt": "A pandit ji performing Asthi Visarjan, immersing the ashes with flowers in the Ganga at the ghats"
      },
      "features": [
        {
          "icon": "urn",
          "lines": [
            "Asthi Sanchayan",
            "(Collection)"
          ]
        },
        {
          "icon": "waves",
          "lines": [
            "Asthi Visarjan",
            "(Sacred Immersion)"
          ]
        },
        {
          "icon": "pandit",
          "lines": [
            "Pandit / Purohit",
            "Support"
          ]
        },
        {
          "icon": "map-pin",
          "lines": [
            "Key Pilgrimage",
            "Destinations"
          ]
        }
      ],
      "includes": {
        "title": "Our Services Include",
        "items": [
          "Asthi Sanchayan from the cremation site",
          "Travel and arrangements for Asthi Visarjan",
          "Pandit / Purohit for complete ritual guidance",
          "Ritual materials (kalash, flowers, cloth, etc.)",
          "Assistance at leading pilgrimage locations (Varanasi, Haridwar, Prayagraj, Rishikesh, etc.)",
          "End-to-end coordination and family support"
        ],
        "photo": "/images/asthi-visarjan/include-photo.webp",
        "photoAlt": "A temple on the ghats of the Ganga at sunrise, where Asthi Visarjan is performed",
        "decor": "/images/service-booking/lotus.webp",
        "dense": true
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Share",
              "Requirement"
            ]
          },
          {
            "icon": "calendar-check",
            "lines": [
              "Plan &",
              "Arrange"
            ]
          },
          {
            "icon": "car",
            "lines": [
              "Travel &",
              "Ritual Support"
            ]
          },
          {
            "icon": "waves",
            "lines": [
              "Asthi Visarjan",
              "(Immersion)"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Completion &",
              "Family Assistance"
            ]
          }
        ],
        "ghats": "/images/service-booking/ghats.webp"
      },
      "form": {
        "title": [
          "Book Asthi Sanchayan &",
          "Visarjan Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Asthi Sanchayan (Collection)",
            "lines": [
              "Asthi Sanchayan",
              "(Collection)"
            ]
          },
          {
            "value": "Asthi Visarjan (Immersion)",
            "lines": [
              "Asthi Visarjan",
              "(Immersion)"
            ]
          },
          {
            "value": "Both (Collection + Immersion)",
            "lines": [
              "Both",
              "(Collection + Immersion)"
            ],
            "smallSecondLine": true
          }
        ],
        "fields": [
          {
            "kind": "text",
            "name": "current_location",
            "label": "Current Location (Crematorium / City)",
            "icon": "map-pin",
            "required": true,
            "autoComplete": "address-level2"
          },
          {
            "kind": "select",
            "name": "visarjan_location",
            "label": "Preferred Visarjan Location",
            "icon": "map-pin",
            "required": true,
            "options": [
              "Varanasi (Kashi)",
              "Haridwar",
              "Prayagraj (Triveni Sangam)",
              "Rishikesh",
              "Gaya",
              "Ujjain",
              "Garhmukteshwar",
              "Other / Not decided yet"
            ]
          }
        ],
        "detailsPlaceholder": "Additional Details (e.g., number of family members, special rituals, etc.)",
        "submit": "Book Service",
        "subject": "Asthi Sanchayan & Visarjan Service Booking",
        "headerArt": "/images/service-booking/form-header.webp"
      }
    }
  },
  {
    "key": "serviceCremationAntimSanskar",
    "slug": "cremation-antim-sanskar",
    "template": "booking",
    "title": "Cremation & Antim Sanskar Services",
    "description": "Complete Hindu cremation and Antim Sanskar with Vedic rituals, an experienced pandit, ritual kit, wood or electric cremation arrangements and on-ground family support. Book with Moksha Voyage.",
    "content": {
      "slug": "cremation",
      "schema": {
        "name": "Cremation & Antim Sanskar Services",
        "serviceType": "Hindu cremation and Antim Sanskar (last rites)"
      },
      "hero": {
        "titleLines": [
          "Cremation &",
          "Antim Sanskar"
        ],
        "titleAccent": "Services",
        "text": "Complete and respectful cremation arrangements with Vedic rituals, pandit support and full on-ground coordination, ensuring a dignified and peaceful final journey.",
        "photo": "/images/cremation/hero.webp",
        "photoAlt": "A pandit ji praying with folded hands beside a cremation pyre decorated with marigold garlands at the ghats"
      },
      "features": [
        {
          "icon": "hands-lotus",
          "lines": [
            "Complete",
            "Ritual Support"
          ],
          "strokeWidth": 2
        },
        {
          "icon": "pandit",
          "lines": [
            "Experienced",
            "Pandit / Purohit"
          ],
          "strokeWidth": 1.9
        },
        {
          "icon": "gear-check",
          "lines": [
            "End-to-End",
            "Coordination"
          ],
          "strokeWidth": 1.8
        },
        {
          "icon": "om",
          "lines": [
            "Traditional &",
            "Vedic Conduct"
          ],
          "strokeWidth": 1.8
        }
      ],
      "includes": {
        "title": "Our Cremation Services Include",
        "items": [
          "Arrangement at cremation ground (ghat)",
          "Pandit / Purohit for Antim Sanskar rituals",
          "Ritual kit and required religious items",
          "Coordination for wood / electric cremation",
          "On-ground support and family assistance",
          "Post-cremation guidance (as needed)"
        ],
        "photo": "/images/cremation/include-photo.webp",
        "photoAlt": "A brass diya, copper kalash with incense and flowers on a puja thali by the river",
        "decor": "/images/service-booking/lotus.webp"
      },
      "process": {
        "title": [
          "The Simple",
          "Process"
        ],
        "steps": [
          {
            "icon": "phone-call",
            "lines": [
              "Share",
              "Requirements"
            ]
          },
          {
            "icon": "calendar-check",
            "lines": [
              "Arrangement &",
              "Coordination"
            ]
          },
          {
            "icon": "pyre",
            "lines": [
              "Cremation &",
              "Rituals"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Post-Cremation",
              "Support"
            ]
          }
        ],
        "ghats": "/images/service-booking/ghats.webp",
        "light": true,
        "iconCircle": true,
        "ghatsBeside": true
      },
      "form": {
        "title": [
          "Book Cremation &",
          "Antim Sanskar Service"
        ],
        "requirementLabel": "Preferred Cremation Type",
        "requirements": [
          {
            "value": "Traditional (Wood-Based)",
            "lines": [
              "Traditional",
              "(Wood-Based)"
            ]
          },
          {
            "value": "Electric (Environment-Friendly)",
            "lines": [
              "Electric",
              "(Environment-Friendly)"
            ]
          }
        ],
        "fields": [
          {
            "kind": "text",
            "name": "location",
            "label": "Location (City / Area)",
            "icon": "map-pin",
            "required": true,
            "autoComplete": "address-level2"
          }
        ],
        "stackDateTime": true,
        "detailsPlaceholder": "Additional Details (e.g., special rituals, pandit preference, etc.)",
        "submit": "Book Service",
        "subject": "Cremation & Antim Sanskar Service Booking",
        "headerArt": "/images/service-booking/form-header.webp"
      }
    }
  },
  {
    "key": "serviceDocumentationLegalAssistance",
    "slug": "documentation-legal-assistance",
    "template": "booking",
    "title": "Documentation & Legal Assistance Service",
    "description": "End-to-end help with the death certificate, cremation / burial permissions, transportation papers, insurance and bank claims and other legal formalities after a death. Book with Moksha Voyage.",
    "content": {
      "slug": "documentation-legal",
      "schema": {
        "name": "Documentation & Legal Assistance Service",
        "serviceType": "Death certificate, cremation permissions and legal formalities after a death"
      },
      "hero": {
        "titleLines": [
          "Documentation &",
          "Legal Assistance"
        ],
        "titleAccent": "Service",
        "text": "End-to-end support for all essential documents, legal formalities and official clearances related to the final rites, ensuring a smooth, compliant and stress-free process for the family.",
        "photo": "/images/documentation-legal/hero.webp",
        "photoAlt": "A Moksha Voyage advisor going through documents with an elderly couple at home"
      },
      "features": [
        {
          "icon": "/images/documentation-legal/icon-documentation.webp",
          "lines": [
            "Documentation",
            "Support"
          ]
        },
        {
          "icon": "/images/documentation-legal/icon-legal.webp",
          "lines": [
            "Legal & Official",
            "Formalities"
          ]
        },
        {
          "icon": "/images/documentation-legal/icon-permissions.webp",
          "lines": [
            "Permissions &",
            "Clearances"
          ]
        },
        {
          "icon": "/images/documentation-legal/icon-identity.webp",
          "lines": [
            "Identity &",
            "Certification"
          ]
        },
        {
          "icon": "/images/documentation-legal/icon-assistance.webp",
          "lines": [
            "End-to-End",
            "Assistance"
          ]
        }
      ],
      "includes": {
        "title": "What We Handle",
        "items": [
          "Death certificate assistance",
          "Cremation / burial permissions",
          "Coordination with hospital, authorities and ghat",
          "Documentation for body transportation (within India or abroad)",
          "Support for insurance, bank and other claims",
          "Guidance on legal and post-ritual formalities"
        ],
        "photo": "/images/documentation-legal/include-photo.webp",
        "photoAlt": "A death certificate with a pen beside a lit diya and white flowers",
        "decor": "/images/service-booking/lotus.webp",
        "dense": true,
        "side": {
          "title": "Key Documents",
          "subtitle": "(As Applicable)",
          "icon": "file-lines",
          "items": [
            "Death Certificate",
            "Identity Proof (Aadhaar / PAN)",
            "Hospital / Medical Records",
            "Permission for Cremation / Burial",
            "Transportation / Repatriation Papers",
            "Other Documents (as per specific requirement)"
          ]
        }
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Share",
              "Requirement"
            ]
          },
          {
            "icon": "file-lines",
            "lines": [
              "Document",
              "Checklist"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Coordination",
              "& Submission"
            ]
          },
          {
            "icon": "circle-check",
            "lines": [
              "Permissions",
              "& Clearance"
            ]
          },
          {
            "icon": "handshake",
            "lines": [
              "Completion",
              "& Handover"
            ]
          }
        ],
        "ghats": "/images/service-booking/ghats.webp"
      },
      "form": {
        "title": [
          "Book Documentation",
          "Support Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Documentation Support",
            "lines": [
              "Documentation",
              "Support"
            ]
          },
          {
            "value": "Legal Formalities",
            "lines": [
              "Legal Formalities",
              ""
            ]
          },
          {
            "value": "Both",
            "lines": [
              "Both",
              ""
            ]
          }
        ],
        "fields": [
          {
            "kind": "text",
            "name": "location",
            "label": "Location (City / Area)",
            "icon": "map-pin",
            "required": true,
            "autoComplete": "address-level2"
          }
        ],
        "detailsPlaceholder": "Additional Details (e.g., purpose, documents required, special assistance, etc.)",
        "submit": "Book Service",
        "subject": "Documentation & Legal Assistance Booking",
        "headerArt": "/images/documentation-legal/form-header.webp",
        "headerIcon": "file-check"
      }
    }
  },
  {
    "key": "serviceFloralDecorationVenue",
    "slug": "floral-decoration-venue",
    "template": "booking",
    "title": "Floral Decoration & Venue Service",
    "description": "Dignified floral décor and venue arrangements for Antim Darshan, prayer meetings, Terahvi, Barsi and memorial gatherings, with custom themes and complete on-site coordination. Book with Moksha Voyage.",
    "content": {
      "slug": "floral-decoration",
      "schema": {
        "name": "Floral Decoration & Venue Services",
        "serviceType": "Floral decoration and venue arrangement for funeral and memorial ceremonies"
      },
      "hero": {
        "titleLines": [
          "Floral Decoration &",
          "Venue"
        ],
        "titleAccent": "Service",
        "text": "Dignified and serene arrangements that create a respectful environment for the final farewell, prayer meetings and memorial gatherings.",
        "photo": "/images/floral-decoration-venue/hero.webp",
        "photoAlt": "Elegant white floral decoration around a casket and memorial portrait with diyas"
      },
      "features": [
        {
          "icon": "lotus",
          "lines": [
            "Respectful",
            "Floral Arrangements"
          ]
        },
        {
          "icon": "/images/floral-decoration-venue/icon-venue.webp",
          "lines": [
            "Venue",
            "Arrangements"
          ]
        },
        {
          "icon": "/images/floral-decoration-venue/icon-themes.webp",
          "lines": [
            "Custom",
            "Themes"
          ]
        },
        {
          "icon": "/images/floral-decoration-venue/icon-seating.webp",
          "lines": [
            "Seating &",
            "Guest Setup"
          ]
        },
        {
          "icon": "/images/floral-decoration-venue/icon-coordination.webp",
          "lines": [
            "End-to-End",
            "Coordination"
          ]
        }
      ],
      "includes": {
        "title": "What We Provide",
        "items": [
          "Elegant and dignified floral décor (fresh flowers)",
          "Custom themes as per family preference",
          "Venue setup for prayer meeting, homage or memorial gathering",
          "Seating, stage and basic arrangements",
          "Coordination with florist, venue and service team",
          "On-site support for a smooth and respectful ceremony"
        ],
        "photo": "/images/floral-decoration-venue/include-photo.webp",
        "photoAlt": "A dignified white floral bouquet of lilies and roses beside a lit diya",
        "decor": "/images/service-booking/lotus.webp",
        "dense": true,
        "side": {
          "title": "Suitable For",
          "icon": "calendar-check",
          "items": [
            "Antim Darshan",
            "Prayer Meeting (Shok Sabha)",
            "Terahvi (13th Day)",
            "Barsi (Annual Ceremony)",
            "Memorial Gathering"
          ]
        }
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Share Your",
              "Requirement"
            ]
          },
          {
            "icon": "calendar-check",
            "lines": [
              "Discuss",
              "Options & Theme"
            ]
          },
          {
            "icon": "/images/floral-decoration-venue/icon-themes.webp",
            "lines": [
              "Confirm",
              "Decoration & Venue"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "On-Site",
              "Execution"
            ]
          },
          {
            "icon": "/images/floral-decoration-venue/icon-coordination.webp",
            "lines": [
              "Event",
              "Support & Closure"
            ]
          }
        ],
        "ghats": "/images/service-booking/ghats.webp"
      },
      "form": {
        "title": [
          "Book Floral Decoration",
          "& Venue Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Floral Decoration (Only)",
            "lines": [
              "Floral Decoration",
              "(Only)"
            ]
          },
          {
            "value": "Decoration + Venue Arrangement",
            "lines": [
              "Decoration +",
              "Venue Arrangement"
            ]
          }
        ],
        "fields": [
          {
            "kind": "text",
            "name": "location",
            "label": "Location (City / Area)",
            "icon": "map-pin",
            "required": true,
            "autoComplete": "address-level2"
          }
        ],
        "detailsPlaceholder": "Additional Details (e.g., type of venue, seating capacity, special floral theme, etc.)",
        "submit": "Book Service",
        "subject": "Floral Decoration & Venue Service Booking",
        "headerArt": "/images/floral-decoration-venue/form-header.webp",
        "headerIcon": "lotus"
      }
    }
  },
  {
    "key": "serviceMortuaryPreservation",
    "slug": "mortuary-preservation",
    "template": "booking",
    "title": "Mortuary & Preservation Services",
    "description": "Respectful and hygienic mortuary care: body preservation, preparation and safe holding until the final rites, with hospital coordination and 24×7 support. Book a mortuary service with Moksha Voyage.",
    "content": {
      "slug": "mortuary",
      "schema": {
        "name": "Mortuary & Preservation Services",
        "serviceType": "Mortuary and body preservation"
      },
      "hero": {
        "titleLines": [
          "Mortuary &",
          "Preservation"
        ],
        "titleAccent": "Services",
        "text": "Respectful and hygienic care for the deceased, including preservation, preparation and safe holding until the final rites, with dignity and compassion.",
        "photo": "/images/mortuary-preservation/hero.webp",
        "photoAlt": "Moksha Voyage mortuary staff preparing a body with care in a clean, temperature-controlled mortuary"
      },
      "features": [
        {
          "icon": "shield-check",
          "lines": [
            "Hygienic &",
            "Safe Environment"
          ]
        },
        {
          "icon": "snowflake",
          "lines": [
            "Preservation",
            "and Care"
          ]
        },
        {
          "icon": "hands-heart",
          "lines": [
            "Dignified",
            "Handling"
          ]
        },
        {
          "icon": "clock-247",
          "lines": [
            "24×7",
            "Availability"
          ]
        }
      ],
      "includes": {
        "title": "Our Mortuary Services Include",
        "items": [
          "Temporary preservation of the body (as required)",
          "Hygienic mortuary facilities with temperature control",
          "Body preparation (cleaning, dressing and final setup)",
          "Safe holding until the cremation or final rites",
          "Coordination with hospitals, home or funeral venue",
          "Support for legal, medical and documentation requirements"
        ],
        "photo": "/images/mortuary-preservation/cabinets.webp",
        "photoAlt": "Stainless steel mortuary cold storage cabinets in a clean, temperature-controlled facility",
        "decor": "/images/service-booking/lotus.webp"
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "clipboard-check",
            "lines": [
              "Receive",
              "Request"
            ]
          },
          {
            "icon": "truck",
            "lines": [
              "Arrangements",
              "& Transfer"
            ]
          },
          {
            "icon": "snowflake",
            "lines": [
              "Preservation",
              "& Preparation"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Coordination for",
              "Final Rites"
            ]
          }
        ],
        "ghats": "/images/service-booking/ghats.webp"
      },
      "form": {
        "title": [
          "Book Mortuary &",
          "Preservation Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Body Preservation (Mortuary)",
            "lines": [
              "Body Preservation",
              "(Mortuary)"
            ]
          },
          {
            "value": "Preparation & Holding Only",
            "lines": [
              "Preparation &",
              "Holding Only"
            ]
          }
        ],
        "fields": [
          {
            "kind": "text",
            "name": "pickup",
            "label": "Pick-up Location",
            "icon": "map-pin",
            "required": true,
            "autoComplete": "street-address"
          },
          {
            "kind": "text",
            "name": "facility",
            "label": "Current Location / Hospital / Facility",
            "icon": "map-pin",
            "required": true
          }
        ],
        "detailsPlaceholder": "Additional Details (e.g., hospital name, requirements, etc.)",
        "submit": "Book Service",
        "subject": "Mortuary & Preservation Service Booking",
        "headerArt": "/images/service-booking/form-header.webp"
      }
    }
  },
  {
    "key": "servicePanditPurohitSupport",
    "slug": "pandit-purohit-support",
    "template": "booking",
    "title": "Pandit & Ritual Support Service",
    "description": "Qualified and experienced Pandit / Purohit support for Antim Sanskar, daily rituals, Pind Daan, Tarpan, Shraddha and Vedic pujas, with complete guidance and arrangement. Book a Pandit with Moksha Voyage.",
    "content": {
      "slug": "pandit-purohit",
      "schema": {
        "name": "Pandit & Ritual Support Services",
        "serviceType": "Pandit and Purohit support for death rituals, ceremonies and Vedic practices"
      },
      "hero": {
        "titleLines": [
          "Pandit &",
          "Ritual Support"
        ],
        "titleAccent": "Service",
        "text": "Qualified and experienced Pandit / Purohit support for all death‑related rituals, ceremonies and Vedic practices, with complete guidance and arrangement.",
        "photo": "/images/pandit-purohit-support/hero.webp",
        "photoAlt": "A pandit ji performing a Vedic ritual, offering flowers into the sacred havan fire"
      },
      "features": [
        {
          "icon": "lotus",
          "lines": [
            "Qualified",
            "Pandit / Purohit"
          ]
        },
        {
          "icon": "/images/pandit-purohit-support/icon-books.webp",
          "lines": [
            "Vedic &",
            "Traditional Rituals"
          ]
        },
        {
          "icon": "calendar-check",
          "lines": [
            "All Ritual",
            "Arrangements"
          ]
        },
        {
          "icon": "users-three",
          "lines": [
            "Family Guidance",
            "& Participation"
          ]
        },
        {
          "icon": "shield-check",
          "lines": [
            "Authentic &",
            "Respectful Conduct"
          ]
        }
      ],
      "includes": {
        "title": "Our Pandit & Ritual Services Include",
        "items": [
          "Antim Sanskar (Final Rites) performed by a qualified pandit",
          "Daily rituals from the 1st to the 13th day",
          "Pind Daan, Tarpan and Shraddha ceremonies",
          "Havan and Vedic Pujas, as required",
          "Guidance on customs, muhurat and vidhi-vidhan",
          "On-site or at-home ritual support, with Brahmin Bhoj arrangement"
        ],
        "photo": "/images/pandit-purohit-support/include-photo.webp",
        "photoAlt": "Diya, flowers and incense arranged for a Vedic ritual",
        "decor": "/images/service-booking/lotus.webp",
        "dense": true
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Share",
              "Requirement"
            ]
          },
          {
            "icon": "calendar-check",
            "lines": [
              "Plan",
              "Rituals"
            ]
          },
          {
            "icon": "pandit",
            "lines": [
              "Arrange Pandit",
              "& Materials"
            ]
          },
          {
            "icon": "om",
            "lines": [
              "Conduct",
              "Rituals"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Family",
              "Support"
            ]
          }
        ],
        "ghats": "/images/service-booking/ghats.webp"
      },
      "form": {
        "title": [
          "Book Pandit &",
          "Ritual Support Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Complete Ritual Support",
            "lines": [
              "Complete Ritual",
              "Support"
            ]
          },
          {
            "value": "Specific Ritual (Select from list)",
            "lines": [
              "Specific Ritual",
              "(Select from list)"
            ],
            "smallSecondLine": true
          }
        ],
        "fields": [
          {
            "kind": "text",
            "name": "location",
            "label": "Location (City / Area)",
            "icon": "map-pin",
            "required": true,
            "autoComplete": "address-level2"
          }
        ],
        "detailsPlaceholder": "Additional Details (e.g., type of ritual, family size, special requests, etc.)",
        "submit": "Book Service",
        "subject": "Pandit & Ritual Support Service Booking",
        "headerArt": "/images/service-booking/form-header.webp"
      }
    }
  },
  {
    "key": "servicePrePlanningAssistance",
    "slug": "pre-planning-assistance",
    "template": "booking",
    "title": "Pre-Planning Assistance Service",
    "description": "Plan your final journey in advance with Moksha Voyage: personalised guidance, preferred services and packages, religious preferences and documentation recorded, so your wishes are respected and your family is free from stress.",
    "content": {
      "slug": "pre-planning",
      "schema": {
        "name": "Pre-Planning Assistance Service",
        "serviceType": "Funeral pre-planning and pre-arrangement consultation"
      },
      "hero": {
        "titleLines": [
          "Pre-Planning",
          "Assistance"
        ],
        "titleAccent": "Service",
        "textWidth": 420,
        "text": "A thoughtful and organised way to plan your final journey in advance, ensuring your wishes are respected and your family is free from unnecessary stress.",
        "photo": "/images/pre-planning/hero.webp",
        "photoAlt": "A Moksha Voyage advisor going through a pre-planning options booklet with an elderly couple at home"
      },
      "features": [
        {
          "icon": "handshake",
          "lines": [
            "Plan in",
            "Advance"
          ]
        },
        {
          "icon": "clipboard-check",
          "lines": [
            "As per Your",
            "Wishes"
          ]
        },
        {
          "icon": "users-three",
          "lines": [
            "Family",
            "Peace of Mind"
          ]
        },
        {
          "icon": "diya",
          "lines": [
            "Ritual &",
            "Tradition Support"
          ]
        },
        {
          "icon": "shield-check",
          "lines": [
            "Transparent",
            "& Trusted"
          ]
        },
        {
          "icon": "hands-lotus",
          "lines": [
            "Complete",
            "Coordination"
          ]
        }
      ],
      "includes": {
        "title": "How We Help",
        "items": [
          "Personalised end-of-life planning guidance",
          "Selection of preferred services and packages",
          "Documentation and key information readiness",
          "Religious and cultural preferences recording",
          "Financial and operational planning support",
          "Confidential, respectful and family-focused process"
        ],
        "photo": "/images/pre-planning/include-photo.webp",
        "photoAlt": "An elderly woman sitting peacefully on the ghats, looking at the river and temples at sunrise",
        "decor": "/images/service-booking/lotus.webp",
        "tight": true,
        "side": {
          "title": "Ideal For",
          "icon": "calendar-check",
          "items": [
            "Individuals wishing to plan ahead",
            "Senior citizens and couples",
            "NRIs and overseas families",
            "People with specific ritual needs",
            "Those who prefer an organised and stress-free process"
          ]
        }
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "calendar-check",
            "lines": [
              "Book a",
              "Consultation"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Discuss",
              "Your Preferences"
            ]
          },
          {
            "icon": "file-lines",
            "lines": [
              "Finalise",
              "Plan & Services"
            ]
          },
          {
            "icon": "shield-check",
            "lines": [
              "Record & Keep",
              "Details Secure"
            ]
          },
          {
            "icon": "hands-heart",
            "lines": [
              "Support Your",
              "Family When Needed"
            ]
          }
        ],
        "ghats": "/images/service-booking/ghats.webp"
      },
      "form": {
        "title": [
          "Book Pre-Planning",
          "Assistance Service"
        ],
        "requirementLabel": "Planning Requirement",
        "requirements": [
          {
            "value": "Individual (Self)",
            "lines": [
              "Individual",
              "(Self)"
            ]
          },
          {
            "value": "For Family Member",
            "lines": [
              "For Family",
              "Member"
            ]
          },
          {
            "value": "Family Planning",
            "lines": [
              "Family",
              "Planning"
            ]
          }
        ],
        "fields": [
          {
            "kind": "select",
            "name": "location",
            "label": "Location (City / Area)",
            "icon": "map-pin",
            "required": true,
            "options": [
              "Delhi NCR",
              "Mumbai",
              "Bengaluru",
              "Chennai",
              "Kolkata",
              "Hyderabad",
              "Ahmedabad",
              "Pune",
              "Indore",
              "Varanasi",
              "Haridwar",
              "Rishikesh",
              "Prayagraj",
              "Outside India (NRI)",
              "Other"
            ]
          }
        ],
        "stackDateTime": true,
        "dateLabel": "Preferred Consultation Date",
        "detailsPlaceholder": "Additional Details (e.g., specific rituals, package preference, religious customs, etc.)",
        "submit": "Book Consultation",
        "subject": "Pre-Planning Assistance Consultation Booking",
        "headerArt": "/images/service-booking/form-header.webp"
      }
    }
  },
  {
    "key": "serviceReligiousRitualsCeremonies",
    "slug": "religious-rituals-ceremonies",
    "template": "booking",
    "title": "Religious Rituals & Ceremonies",
    "description": "Asthi Sanchayan, Asthi Visarjan and all related rituals performed as per tradition, with purohit arrangements, guidance and on-ground support. Book with Moksha Voyage.",
    "content": {
      "slug": "religious-rituals",
      "schema": {
        "name": "Religious Rituals & Ceremonies",
        "serviceType": "Asthi Sanchayan, Visarjan and related rituals performed as per tradition"
      },
      "hero": {
        "titleLines": [
          "Religious Rituals &",
          ""
        ],
        "titleAccent": "Ceremonies",
        "text": "Asthi Sanchayan, Visarjan and all related rituals performed as per tradition.",
        "endsAtForm": true,
        "textWidth": 290,
        "photo": "/images/services/religious/banner.webp",
        "photoAlt": "A family praying with a priest on the ghats of the Ganga at sunrise, offering flowers and lighting a diya"
      },
      "features": [
        {
          "icon": "urn",
          "lines": [
            "Asthi",
            "Sanchayan"
          ]
        },
        {
          "icon": "waves",
          "lines": [
            "Asthi",
            "Visarjan"
          ]
        },
        {
          "icon": "namaste",
          "lines": [
            "Religious",
            "Rituals"
          ]
        },
        {
          "icon": "lamp-lotus",
          "lines": [
            "Ceremonies",
            "(As per Tradition)"
          ]
        },
        {
          "icon": "users-three",
          "lines": [
            "End-to-End",
            "Assistance"
          ]
        }
      ],
      "includes": {
        "title": "Our Ritual Services",
        "items": [
          "Asthi Sanchayan (Collection of Ashes)",
          "Asthi Visarjan (Immersion Ceremony)",
          "Performance of all related rituals",
          "Purohit / Priest arrangements",
          "Rituals as per your family's customs & beliefs",
          "Complete guidance and on-ground support"
        ],
        "photo": "/images/services/religious/card.webp",
        "photoAlt": "Hands offering flower petals into the river during a ritual",
        "decor": "/images/service-booking/lotus.webp",
        "dense": true
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Share",
              "Requirement"
            ]
          },
          {
            "icon": "file-lines",
            "lines": [
              "Plan Rituals",
              "& Arrangements"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Coordination",
              "with Priest"
            ]
          },
          {
            "icon": "map-pin",
            "lines": [
              "On-Ground",
              "Assistance"
            ]
          },
          {
            "icon": "check",
            "lines": [
              "Completion",
              "of Rituals"
            ]
          }
        ],
        "ghats": "/images/service-booking/ghats.webp",
        "light": true,
        "iconCircle": true,
        "ghatsBeside": true,
        "bigArrows": true
      },
      "form": {
        "title": [
          "Book Religious Rituals",
          "& Ceremonies Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Asthi Sanchayan",
            "lines": [
              "Asthi",
              "Sanchayan"
            ]
          },
          {
            "value": "Asthi Visarjan",
            "lines": [
              "Asthi",
              "Visarjan"
            ]
          },
          {
            "value": "Other Rituals",
            "lines": [
              "Other",
              "Rituals"
            ]
          }
        ],
        "fields": [
          {
            "kind": "text",
            "name": "location",
            "label": "Location (City / Area)",
            "icon": "map-pin",
            "required": true,
            "autoComplete": "address-level2"
          }
        ],
        "detailsPlaceholder": "Additional Details (e.g., specific ritual, priest requirement, family customs, etc.)",
        "submit": "Book Service",
        "subject": "Religious Rituals & Ceremonies Service Booking",
        "headerArt": "/images/service-booking/form-header.webp"
      }
    }
  },
  {
    "key": "serviceTerahviBarsi",
    "slug": "terahvi-barsi",
    "template": "booking",
    "title": "Terahvi (13-Day Ritual) & Barsi Services",
    "description": "Complete support for the 1st to 13th day rituals (Terahvi) and Barsi: daily pandit, havan, pind daan, tarpan and shraddha, samagri, brahmin bhoj and venue coordination, with a dedicated family coordinator. Book with Moksha Voyage.",
    "content": {
      "slug": "terahvi",
      "schema": {
        "name": "13-Day Ritual & Family Support Service",
        "serviceType": "Terahvi (13th-day) and Barsi rituals"
      },
      "hero": {
        "titleLines": [
          "13-Day Ritual &",
          "Family Support"
        ],
        "titleAccent": "Service",
        "text": "Comprehensive support for all post-cremation rituals from the 1st to the 13th day, with experienced pandit guidance, ceremony arrangements and complete family assistance.",
        "photo": "/images/terahvi/hero.webp",
        "photoAlt": "A pandit ji reading from a sacred book beside a diya while a family prays with folded hands at the ghats"
      },
      "features": [
        {
          "icon": "calendar-checks",
          "lines": [
            "1st to 13th Day",
            "Complete Rituals"
          ]
        },
        {
          "icon": "pandit",
          "lines": [
            "Experienced",
            "Pandit Support"
          ]
        },
        {
          "icon": "users-three",
          "lines": [
            "Ritual Arrangements",
            "at Home or Venue"
          ]
        },
        {
          "icon": "hands-lotus",
          "lines": [
            "Family Assistance",
            "& Coordination"
          ]
        },
        {
          "icon": "lotus",
          "lines": [
            "Tradition, Guidance",
            "& Peace of Mind"
          ]
        }
      ],
      "includes": {
        "title": "What’s Included",
        "items": [
          "Day-wise ritual planning (1st to 13th day)",
          "Daily pandit / purohit arrangement",
          "Havan, Pind Daan, Tarpan and Shraddha rituals",
          "Ritual material (samagri) arrangement",
          "Brahmin bhoj / pind daan (as per tradition)",
          "Coordination for venue, seating and food (as required)",
          "Guidance on customs, muhurat and Vidhi",
          "Dedicated family coordinator throughout"
        ],
        "photo": "/images/terahvi/include-photo.webp",
        "photoAlt": "A brass kalash with mango leaves and coconut, a lit diya, flowers and sacred books for the 13th-day rituals",
        "decor": "/images/service-booking/lotus.webp",
        "tight": true
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "clipboard-check",
            "lines": [
              "Share",
              "Requirements"
            ]
          },
          {
            "icon": "calendar-check",
            "lines": [
              "Plan",
              "Rituals"
            ]
          },
          {
            "icon": "pandit",
            "lines": [
              "Arrange",
              "Pandit & Materials"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Conduct",
              "Day-wise Rituals"
            ]
          },
          {
            "icon": "handshake",
            "lines": [
              "Continuous",
              "Family Support"
            ]
          }
        ],
        "ghats": "/images/service-booking/ghats.webp",
        "light": true
      },
      "form": {
        "title": [
          "Book 13-Day Ritual",
          "Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Complete 13-Day Package",
            "lines": [
              "Complete 13-Day",
              "Package"
            ]
          },
          {
            "value": "Specific Day(s)",
            "lines": [
              "Specific Day(s)",
              "(Select as per need)"
            ],
            "smallSecondLine": true
          }
        ],
        "fields": [
          {
            "kind": "text",
            "name": "location",
            "label": "Location (City / Area)",
            "icon": "map-pin",
            "required": true,
            "autoComplete": "address-level2"
          }
        ],
        "stackDateTime": true,
        "dateLabel": "Preferred Start Date",
        "detailsPlaceholder": "Additional Details (e.g., specific rituals, family size, etc.)",
        "submit": "Book Service",
        "subject": "13-Day Ritual (Terahvi) Service Booking",
        "headerArt": "/images/service-booking/form-header.webp"
      }
    }
  },
  {
    "key": "serviceBrahminBhojCatering",
    "slug": "brahmin-bhoj-catering",
    "template": "simpleBooking",
    "title": "Brahmin Bhoj & Catering Service",
    "description": "Respectful arrangement of Brahmin Bhoj and satvik catering for Terahvi, Barsi and other memorial ceremonies, with hygienic food, complete setup and on-site coordination. Book with Moksha Voyage.",
    "content": {
      "jsonLd": {
        "name": "Brahmin Bhoj & Catering Service",
        "serviceType": "Brahmin Bhoj and sattvik catering for memorial rituals"
      },
      "hero": {
        "titleLines": [
          "Brahmin Bhoj &",
          "Catering"
        ],
        "titleAccent": "Service",
        "text": "A sacred and respectful arrangement of Brahmin Bhoj and traditional catering for post-death rituals, especially on the 10th, 12th, 13th day (Terahvi) and other memorial ceremonies."
      },
      "features": [
        {
          "icon": "lotus",
          "lines": [
            "Traditional",
            "Satvik Meals"
          ]
        },
        {
          "icon": "users-three",
          "lines": [
            "Brahmin",
            "Bhoj Arrangement"
          ]
        },
        {
          "icon": "cloche",
          "lines": [
            "Complete",
            "Catering Support"
          ]
        },
        {
          "icon": "leaf",
          "lines": [
            "Pure &",
            "Hygienic Food"
          ]
        },
        {
          "icon": "handshake",
          "lines": [
            "Ritual-Aligned",
            "Service"
          ]
        }
      ],
      "includes": {
        "title": "What We Arrange",
        "items": [
          "Arrangement of qualified and experienced Brahmins",
          "Satvik and traditional food (as per ritual norms)",
          "Customised menu for Brahmin Bhoj and family guests",
          "Complete catering setup (cooking, serving, staff)",
          "Hygienic, pure and high-quality ingredients",
          "On-site coordination and timely service"
        ]
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Share",
              "Your Requirement"
            ]
          },
          {
            "icon": "calendar-checks",
            "lines": [
              "Confirm",
              "Date & Count"
            ]
          },
          {
            "icon": "chef-hat",
            "lines": [
              "Plan Menu",
              "& Arrangement"
            ]
          },
          {
            "icon": "cloche",
            "lines": [
              "On-Site",
              "Execution"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Brahmin Bhoj",
              "& Completion"
            ]
          }
        ]
      },
      "form": {
        "title": [
          "Book Brahmin Bhoj &",
          "Catering Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Brahmin Bhoj (Only)",
            "lines": [
              "Brahmin Bhoj",
              "(Only)"
            ]
          },
          {
            "value": "Brahmin Bhoj with Catering",
            "lines": [
              "Brahmin Bhoj",
              "with Catering"
            ]
          }
        ],
        "submit": "Book Service",
        "subject": "Brahmin Bhoj & Catering Service Booking"
      },
      "fields": {
        "pickup": "Location (City / Area)",
        "details": "Additional Details (e.g., number of Brahmins, number of guests, food preference, etc.)"
      },
      "photos": {
        "hero": "/images/brahmin-bhoj/hero.webp",
        "heroAlt": "A priest and Brahmins seated for Brahmin Bhoj while a Moksha Voyage attendant serves a traditional satvik meal",
        "includes": "/images/brahmin-bhoj/thali.webp",
        "includesAlt": "A traditional satvik thali with rice, dal, vegetables and roti served on a banana leaf"
      }
    }
  },
  {
    "key": "serviceFamilyAssistanceCoordination",
    "slug": "family-assistance-coordination",
    "template": "simpleBooking",
    "title": "Family Assistance & Coordination Service",
    "description": "On-ground, end-to-end support that stands with your family at every step: a dedicated coordinator, scheduling, logistics and compassionate assistance. Book with Moksha Voyage.",
    "content": {
      "jsonLd": {
        "name": "Family Assistance & Coordination Service",
        "serviceType": "Family support and coordination for funeral arrangements"
      },
      "hero": {
        "titleLines": [
          "Family Assistance &",
          "Coordination"
        ],
        "titleAccent": "Service",
        "text": "A compassionate, on-ground support service that stands with your family at every step, handling arrangements, coordination and logistics with care, sensitivity and respect."
      },
      "features": [
        {
          "icon": "users-three",
          "lines": [
            "Dedicated",
            "Family Coordinator"
          ]
        },
        {
          "icon": "calendar-checks",
          "lines": [
            "Arrangements",
            "& Scheduling"
          ]
        },
        {
          "icon": "truck",
          "lines": [
            "Travel &",
            "Logistics Support"
          ]
        },
        {
          "icon": "headset",
          "lines": [
            "On-Ground",
            "Assistance"
          ]
        },
        {
          "icon": "hands-heart",
          "lines": [
            "Emotional",
            "& Practical Support"
          ]
        }
      ],
      "includes": {
        "title": "How We Support Your Family",
        "items": [
          "Single point of contact for all arrangements",
          "Coordination with pandit, vendor and venue",
          "Travel, logistics and support for outstation family",
          "Ritual scheduling and timely follow-ups",
          "Guidance on required items and preparations",
          "Compassionate assistance throughout the process"
        ]
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Connect",
              "with Us"
            ]
          },
          {
            "icon": "calendar-checks",
            "lines": [
              "Understand",
              "Your Needs"
            ]
          },
          {
            "icon": "clipboard-check",
            "lines": [
              "Coordinate",
              "Arrangements"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "On-Ground",
              "Support"
            ]
          },
          {
            "icon": "handshake",
            "lines": [
              "End-to-End",
              "Family Assistance"
            ]
          }
        ]
      },
      "form": {
        "title": [
          "Book Family Assistance",
          "& Coordination Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Complete Family Assistance",
            "lines": [
              "Complete Family",
              "Assistance"
            ]
          },
          {
            "value": "Specific Support (Select from list)",
            "lines": [
              "Specific Support",
              "(Select from list)"
            ]
          }
        ],
        "submit": "Book Service",
        "subject": "Family Assistance & Coordination Service Booking"
      },
      "fields": {
        "pickup": "Location (City / Area)",
        "details": "Additional Details (e.g., number of family members, special needs, etc.)"
      },
      "photos": {
        "hero": "/images/family-assistance/hero.webp",
        "heroEndsAtForm": true,
        "heroWide": true,
        "heroAlt": "A Moksha Voyage coordinator comforting a grieving family member while the family stands together",
        "includes": "/images/family-assistance/diya.webp",
        "includesAlt": "A brass diya burning beside white flowers"
      }
    }
  },
  {
    "key": "serviceInternationalRepatriation",
    "slug": "international-repatriation",
    "template": "simpleBooking",
    "title": "International Repatriation Service",
    "description": "End-to-end support for bringing mortal remains or ashes from abroad to India: documentation, airline and airport coordination, clearances and final rites. Book an international repatriation service with Moksha Voyage.",
    "content": {
      "jsonLd": {
        "name": "International Repatriation Service",
        "serviceType": "International repatriation of mortal remains and ashes"
      },
      "hero": {
        "titleLines": [
          "International",
          "Repatriation"
        ],
        "titleAccent": "Service",
        "text": "Compassionate and end-to-end support for bringing the mortal remains of your loved one from abroad to India, with complete coordination, documentation and respectful final rites."
      },
      "features": [
        {
          "icon": "plane",
          "lines": [
            "Body",
            "Repatriation"
          ]
        },
        {
          "icon": "urn-heart",
          "lines": [
            "Ashes",
            "Repatriation"
          ]
        },
        {
          "icon": "doc-check",
          "lines": [
            "Documentation",
            "& Clearances"
          ]
        },
        {
          "icon": "control-tower",
          "lines": [
            "Airport",
            "Coordination"
          ]
        },
        {
          "icon": "namaste",
          "lines": [
            "Ritual &",
            "Cultural Support"
          ]
        },
        {
          "icon": "users-three",
          "lines": [
            "Family",
            "Assistance"
          ]
        }
      ],
      "includes": {
        "title": "Our Repatriation Support",
        "items": [
          "Complete assistance for body or ashes repatriation",
          "Coordination with hospitals, funeral homes, airlines and authorities",
          "Preparation and verification of all mandatory documents",
          "Customs, immigration and health clearances",
          "Airport handling in both origin country and India",
          "Transfer to the chosen cremation/ritual location",
          "Ongoing guidance and family coordination"
        ],
        "locations": {
          "title": "Key Documents",
          "subtitle": "(May Vary by Country)",
          "icon": "file-lines",
          "bullet": "check",
          "items": [
            {
              "name": "Death Certificate",
              "note": "(country of demise)"
            },
            {
              "name": "Embalming & Fitness Certificate"
            },
            {
              "name": "No Objection / Release Certificate"
            },
            {
              "name": "Repatriation Permit / Clearance"
            },
            {
              "name": "Passport Copy of the Deceased",
              "note": "(if available)"
            },
            {
              "name": "Identification & Relationship Proof",
              "note": "of the Family Member"
            }
          ]
        }
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "headset",
            "lines": [
              "Understand",
              "Requirement"
            ]
          },
          {
            "icon": "clipboard-check",
            "lines": [
              "Document",
              "& Permits"
            ]
          },
          {
            "icon": "plane",
            "lines": [
              "Airline &",
              "Logistics"
            ]
          },
          {
            "icon": "truck",
            "lines": [
              "Arrival in India",
              "& Transfer"
            ]
          },
          {
            "icon": "temple-roof",
            "lines": [
              "Final Rites",
              "& Ritual Support"
            ]
          }
        ],
        "light": true
      },
      "form": {
        "title": [
          "Book International",
          "Repatriation Service"
        ],
        "requirementLabel": "Repatriation Requirement",
        "requirements": [
          {
            "value": "Body Repatriation",
            "lines": [
              "Body Repatriation"
            ]
          },
          {
            "value": "Ashes Repatriation",
            "lines": [
              "Ashes Repatriation"
            ]
          }
        ],
        "submit": "Book Service",
        "subject": "International Repatriation Service Booking"
      },
      "fields": {
        "pickup": "Country of Origin",
        "facility": "Destination in India",
        "details": "Additional Details (e.g., location, documents available, special requirements, etc.)"
      },
      "photos": {
        "hero": "/images/international-repatriation/hero.webp",
        "heroAlt": "Moksha Voyage staff respectfully carrying a casket with white flowers at an airport apron at sunset",
        "includes": "/images/international-repatriation/cities.webp",
        "includesAlt": "London and New Delhi landmarks joined by the Indian flag"
      }
    }
  },
  {
    "key": "serviceLiveStreamingMemorial",
    "slug": "live-streaming-memorial",
    "template": "simpleBooking",
    "title": "Live Streaming & Memorial Service",
    "description": "Secure, private live streaming of funeral rituals, recordings for the family and memorial video tributes, so loved ones anywhere can stay connected. Book with Moksha Voyage.",
    "content": {
      "jsonLd": {
        "name": "Live Streaming & Memorial Service",
        "serviceType": "Live streaming of funeral rituals and memorial tributes"
      },
      "hero": {
        "titleLines": [
          "Live Streaming &",
          "Memorial"
        ],
        "titleAccent": "Service",
        "text": "Stay connected, honour the departed from anywhere in the world and preserve their memories with our secure live streaming and memorial services."
      },
      "features": [
        {
          "icon": "video",
          "lines": [
            "Private",
            "Live Streaming"
          ]
        },
        {
          "icon": "film",
          "lines": [
            "Memorial",
            "Video & Tribute"
          ]
        },
        {
          "icon": "users-three",
          "lines": [
            "Secure",
            "Family Access"
          ]
        },
        {
          "icon": "monitor",
          "lines": [
            "High-Quality",
            "Streaming"
          ]
        },
        {
          "icon": "download",
          "lines": [
            "Recording &",
            "Download"
          ]
        },
        {
          "icon": "hands-heart",
          "lines": [
            "Personalised",
            "Memorials"
          ]
        }
      ],
      "includes": {
        "title": "What We Provide",
        "items": [
          "Live streaming of funeral and rituals",
          "High-quality, secure and private broadcast",
          "Recording and digital copy for the family",
          "Memorial video / tribute compilation",
          "Personalised tribute presentation (on request)",
          "Technical setup and on-site support"
        ]
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "headset",
            "lines": [
              "Share",
              "Requirement"
            ]
          },
          {
            "icon": "calendar-checks",
            "lines": [
              "Confirm",
              "Date & Service"
            ]
          },
          {
            "icon": "video",
            "lines": [
              "Setup &",
              "Live Streaming"
            ]
          },
          {
            "icon": "film",
            "lines": [
              "Recording &",
              "Memorial"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Share Access",
              "with Family"
            ]
          }
        ]
      },
      "form": {
        "title": [
          "Book Live Streaming",
          "& Memorial Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Live Streaming (Only)",
            "lines": [
              "Streaming",
              "(Only)"
            ]
          },
          {
            "value": "Memorial Video (Only)",
            "lines": [
              "Memorial Video",
              "(Only)"
            ]
          },
          {
            "value": "Live Streaming + Memorial",
            "lines": [
              "Streaming",
              "+ Memorial"
            ]
          }
        ],
        "submit": "Book Service",
        "subject": "Live Streaming & Memorial Service Booking"
      },
      "fields": {
        "pickup": "Ceremony Location (City / Area)",
        "details": "Additional Details (e.g., type of ceremony, number of viewers, language, special instructions, etc.)"
      },
      "photos": {
        "hero": "/images/live-streaming/hero.webp",
        "heroAlt": "A family watching a live-streamed ceremony on a laptop, hands folded in prayer",
        "includes": "/images/live-streaming/portrait.webp",
        "includesAlt": "A garlanded memorial portrait of an elderly man beside a burning diya"
      }
    }
  },
  {
    "key": "servicePindDaan",
    "slug": "pind-daan",
    "template": "simpleBooking",
    "title": "Pind Daan Service",
    "description": "Sacred Pind Daan rituals by experienced Vedic scholars at revered pilgrimage sites such as Gaya, Varanasi and Haridwar, with complete samagri and family guidance. Book a Pind Daan service with Moksha Voyage.",
    "content": {
      "jsonLd": {
        "name": "Pind Daan Service",
        "serviceType": "Pind Daan ritual at sacred pilgrimage sites"
      },
      "hero": {
        "titleLines": [
          "Pind Daan",
          ""
        ],
        "titleAccent": "Service",
        "text": "Sacred Pind Daan rituals performed by experienced Vedic scholars at revered pilgrimage sites, for the peace and higher journey of the departed soul."
      },
      "features": [
        {
          "icon": "lotus",
          "lines": [
            "Vedic",
            "Rituals"
          ],
          "strokeWidth": 2
        },
        {
          "icon": "map-pin",
          "lines": [
            "Revered",
            "Pilgrimage Sites"
          ],
          "strokeWidth": 2.2
        },
        {
          "icon": "pandit-bust",
          "lines": [
            "Experienced",
            "Pandit / Purohit"
          ],
          "strokeWidth": 1.9
        },
        {
          "icon": "stones",
          "lines": [
            "Complete",
            "Ritual Arrangement"
          ],
          "strokeWidth": 1.9
        },
        {
          "icon": "users-three",
          "lines": [
            "Family",
            "Participation"
          ],
          "strokeWidth": 2
        }
      ],
      "includes": {
        "title": "What We Arrange",
        "semibold": true,
        "items": [
          "Pind Daan as per Vedic tradition",
          "Guidance on suitable tithi and muhurat",
          "Arrangement of pandit / purohit",
          "Complete ritual samagri (materials)",
          "Assistance at holy sites (Gaya, Varanasi, Prayagraj, Haridwar, etc.)",
          "Family participation and ritual coordination",
          "Travel, stay and local support (if required)"
        ],
        "locations": {
          "title": "Popular Pind Daan Locations",
          "items": [
            {
              "name": "Gaya"
            },
            {
              "name": "Varanasi"
            },
            {
              "name": "Prayagraj"
            },
            {
              "name": "Haridwar"
            },
            {
              "name": "Other Sacred Sites",
              "note": "(on request)"
            }
          ]
        }
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Share",
              "Requirement"
            ]
          },
          {
            "icon": "calendar-checks",
            "lines": [
              "Plan &",
              "Schedule"
            ]
          },
          {
            "icon": "shrine",
            "lines": [
              "Arrange Ritual",
              "& Materials"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Conduct",
              "Pind Daan"
            ]
          },
          {
            "icon": "lotus",
            "lines": [
              "Post-Ritual",
              "Support"
            ]
          }
        ],
        "light": true
      },
      "form": {
        "title": [
          "Book Pind Daan",
          "Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Complete Pind Daan Service",
            "lines": [
              "Complete",
              "Pind Daan Service"
            ]
          },
          {
            "value": "Specific Ritual (Select from list)",
            "lines": [
              "Specific Ritual",
              "(Select from list)"
            ]
          }
        ],
        "submit": "Book Service",
        "subject": "Pind Daan Service Booking"
      },
      "fields": {
        "pickup": "Preferred Location",
        "details": "Additional Details (e.g., preferred Ghat, family members, specific rituals, etc.)"
      },
      "photos": {
        "hero": "/images/pind-daan/hero.webp",
        "heroEndsAtForm": true,
        "heroAlt": "A pandit guiding a family in prayer through the Pind Daan ritual on the ghats of a sacred river",
        "includes": "/images/pind-daan/offering.webp",
        "includesAlt": "Pind offerings of rice and sesame with flowers and a brass kalash"
      }
    }
  },
  {
    "key": "serviceShradh",
    "slug": "shradh",
    "template": "simpleBooking",
    "title": "Shradh Service",
    "description": "Complete coordination for Shradh ceremonies as per Vedic vidhi and family tradition: pandit, samagri, Pind Daan, Brahmin bhoj and venue. Book a Shradh service with Moksha Voyage.",
    "content": {
      "jsonLd": {
        "name": "Shradh Service",
        "serviceType": "Shradh ceremony for departed ancestors"
      },
      "hero": {
        "titleLines": [
          "Shradh",
          ""
        ],
        "titleAccent": "Service",
        "text": "A sacred post-death ritual performed to offer respect, gratitude and nourishment to the departed soul (ancestors), seeking their peace and continued blessings."
      },
      "features": [
        {
          "icon": "lotus",
          "lines": [
            "Vedic",
            "Rituals"
          ],
          "strokeWidth": 2
        },
        {
          "icon": "calendar-checks",
          "lines": [
            "As per",
            "Tithi & Tradition"
          ],
          "strokeWidth": 2
        },
        {
          "icon": "pandit-bust",
          "lines": [
            "Experienced",
            "Pandit / Purohit"
          ],
          "strokeWidth": 1.9
        },
        {
          "icon": "stones",
          "lines": [
            "Pind &",
            "Brahmin Seva"
          ],
          "strokeWidth": 1.9
        },
        {
          "icon": "users-three",
          "lines": [
            "Family",
            "Participation"
          ],
          "strokeWidth": 2
        }
      ],
      "includes": {
        "title": "What We Arrange",
        "items": [
          "Complete Shradh rituals as per Vedic vidhi",
          "Tithi, sankalp and all required samagri",
          "Arrangement of qualified pandit / purohit",
          "Pind Daan and offerings (as per tradition)",
          "Brahmin bhoj (as required)",
          "Venue arrangement (home or ghat)",
          "Guidance on do's and don'ts for the family"
        ],
        "locations": {
          "title": "Shradh Types",
          "subtitle": "(As per Requirement)",
          "icon": "calendar-checks",
          "bullet": "check",
          "items": [
            {
              "name": "Varshik Shradh (Annual)"
            },
            {
              "name": "Ekodishta Shradh",
              "note": "(For a specific departed soul)"
            },
            {
              "name": "Sarva Pitru Shradh",
              "note": "(For all ancestors)"
            },
            {
              "name": "Mahalaya Shradh",
              "note": "(Pitru Paksha)"
            }
          ]
        }
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Share",
              "Requirement"
            ]
          },
          {
            "icon": "calendar-checks",
            "lines": [
              "Confirm",
              "Date & Ritual"
            ]
          },
          {
            "icon": "package",
            "lines": [
              "Arrange",
              "Samagri & Pandit"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Conduct",
              "Shradh"
            ]
          },
          {
            "icon": "handshake",
            "lines": [
              "Brahmin Bhoj",
              "& Completion"
            ]
          }
        ],
        "light": true
      },
      "form": {
        "title": [
          "Book Shradh",
          "Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Complete Shradh Service",
            "lines": [
              "Complete",
              "Shradh Service"
            ]
          },
          {
            "value": "Specific Support (Select from list)",
            "lines": [
              "Specific Support",
              "(Select from list)"
            ]
          }
        ],
        "submit": "Book Service",
        "subject": "Shradh Service Booking"
      },
      "fields": {
        "pickup": "Location (City / Area)",
        "details": "Additional Details (e.g., tithi, pind daan, number of family members, special requests, etc.)"
      },
      "photos": {
        "hero": "/images/shradh/hero.webp",
        "heroEndsAtForm": true,
        "heroAlt": "A pandit guiding a family in prayer through a Shradh ritual on the ghats of a sacred river",
        "includes": "/images/shradh/offering.webp",
        "includesAlt": "A brass kalash and diya with pind offerings and flowers"
      }
    }
  },
  {
    "key": "serviceTarpan",
    "slug": "tarpan",
    "template": "simpleBooking",
    "title": "Tarpan Service",
    "description": "A sacred Vedic ritual of offering water and prayers to the departed ancestors, with an experienced pandit, pooja samagri and complete guidance. Book a Tarpan service with Moksha Voyage.",
    "content": {
      "jsonLd": {
        "name": "Tarpan Service",
        "serviceType": "Tarpan ritual for departed ancestors"
      },
      "hero": {
        "titleLines": [
          "Tarpan",
          ""
        ],
        "titleAccent": "Service",
        "text": "A sacred Vedic ritual of offering water and prayers to the departed ancestors, performed with proper mantra, tradition and guidance for their peace and upliftment."
      },
      "features": [
        {
          "icon": "lotus",
          "lines": [
            "Ancestral",
            "Ritual"
          ]
        },
        {
          "icon": "book-open",
          "lines": [
            "Vedic",
            "Tradition"
          ]
        },
        {
          "icon": "user",
          "lines": [
            "Experienced",
            "Pandit / Purohit"
          ]
        },
        {
          "icon": "droplet",
          "lines": [
            "Holy Water",
            "Offering (Tarpan)"
          ]
        },
        {
          "icon": "users-three",
          "lines": [
            "Family",
            "Participation"
          ]
        }
      ],
      "includes": {
        "title": "What We Offer",
        "semibold": true,
        "items": [
          "Tarpan performed as per Vedic vidhi",
          "Guidance on tithi, muhurat and gotra",
          "Arrangement of pooja samagri (materials)",
          "Experienced and qualified pandit / purohit",
          "On-site or at-home Tarpan service",
          "Support at sacred river sites (e.g., Ganga, Yamuna, etc.)"
        ],
        "locations": {
          "title": "Types of Tarpan",
          "subtitle": "(As per Need)",
          "icon": "calendar-checks",
          "bullet": "check",
          "items": [
            {
              "name": "Nitya Tarpan",
              "note": "(regular)"
            },
            {
              "name": "Amavasya Tarpan"
            },
            {
              "name": "Pitru Paksha Tarpan"
            },
            {
              "name": "Mahatithi Tarpan",
              "note": "(as per tradition)"
            }
          ]
        }
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Share",
              "Requirement"
            ]
          },
          {
            "icon": "calendar-checks",
            "lines": [
              "Confirm",
              "Date & Ritual"
            ]
          },
          {
            "icon": "package",
            "lines": [
              "Arrange",
              "Puja Samagri"
            ]
          },
          {
            "icon": "shrine",
            "lines": [
              "Conduct",
              "Tarpan Ritual"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Post-Ritual",
              "Guidance"
            ]
          }
        ],
        "light": true
      },
      "form": {
        "title": [
          "Book Tarpan",
          "Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Complete Tarpan Service",
            "lines": [
              "Complete",
              "Tarpan Service"
            ]
          },
          {
            "value": "Specific Tarpan (Select from list)",
            "lines": [
              "Specific Tarpan",
              "(Select from list)"
            ]
          }
        ],
        "submit": "Book Service",
        "subject": "Tarpan Service Booking"
      },
      "fields": {
        "pickup": "Location (City / Area)",
        "details": "Additional Details (e.g., purpose, gotra, family members, special requests, etc.)"
      },
      "photos": {
        "hero": "/images/tarpan/hero.webp",
        "heroEndsAtForm": true,
        "heroAlt": "A pandit guiding a family through the Tarpan water offering on the ghats of a sacred river",
        "includes": "/images/tarpan/hands.webp",
        "includesAlt": "Hands offering holy water to the river with flowers floating on it"
      }
    }
  },
  {
    "key": "serviceTransportationRepatriation",
    "slug": "transportation-repatriation",
    "template": "simpleBooking",
    "title": "Transportation & Repatriation Services",
    "description": "Dignified and timely transfer from home, hospital or any location: ambulance, mortuary van with freezer, domestic transport and international repatriation. Book a transportation service with Moksha Voyage.",
    "content": {
      "jsonLd": {
        "name": "Transportation & Repatriation Services",
        "serviceType": "Funeral transportation and repatriation"
      },
      "hero": {
        "titleLines": [
          "Transportation &",
          "Repatriation"
        ],
        "titleAccent": "Services",
        "text": "Dignified and timely transfer of the departed from home, hospital or any location, within India or abroad, with care, respect and complete coordination."
      },
      "features": [
        {
          "icon": "truck",
          "lines": [
            "Ambulance &",
            "Mortuary Van"
          ]
        },
        {
          "icon": "snowflake",
          "lines": [
            "Freezer Box",
            "Available"
          ]
        },
        {
          "icon": "hands-heart",
          "lines": [
            "Dignified",
            "Handling"
          ]
        },
        {
          "icon": "clock-247",
          "lines": [
            "24×7",
            "Availability"
          ]
        }
      ],
      "includes": {
        "title": "Our Transportation Services Include",
        "items": [
          "Ambulance and mortuary van with freezer facility",
          "Pick-up from home, hospital or any location",
          "Transfer to the cremation ground, ghat or final venue",
          "Domestic transport by road, rail and air",
          "International repatriation of mortal remains or ashes",
          "Coordination of permissions, airline and airport formalities"
        ]
      },
      "process": {
        "title": [
          "Our",
          "Process"
        ],
        "steps": [
          {
            "icon": "clipboard-check",
            "lines": [
              "Share",
              "Requirement"
            ]
          },
          {
            "icon": "truck",
            "lines": [
              "Vehicle",
              "Arrangement"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Permissions &",
              "Coordination"
            ]
          },
          {
            "icon": "snowflake",
            "lines": [
              "Safe Transfer &",
              "Handover"
            ]
          }
        ]
      },
      "form": {
        "title": [
          "Book Transportation &",
          "Repatriation Service"
        ],
        "requirementLabel": "Service Requirement",
        "requirements": [
          {
            "value": "Local / Domestic Transportation",
            "lines": [
              "Local / Domestic",
              "Transportation"
            ]
          },
          {
            "value": "International Repatriation",
            "lines": [
              "International",
              "Repatriation"
            ]
          }
        ],
        "submit": "Book Service",
        "subject": "Transportation & Repatriation Service Booking"
      },
      "fields": {
        "pickup": "Pick-up Location",
        "facility": "Drop-off Location / Destination",
        "details": "Additional Details (e.g., vehicle type, passengers, requirements, etc.)"
      },
      "photos": {
        "hero": "/images/transportation/hero.webp",
        "heroAlt": "Moksha Voyage ambulance van at an airport apron, ready for the dignified transfer of the departed",
        "includes": "/images/transportation/airport.webp",
        "includesAlt": "Aircraft at an airport, for domestic and international transfers"
      }
    }
  },
  {
    "key": "serviceMokshaSankalpSewa",
    "slug": "moksha-sankalp-sewa",
    "template": "sewa",
    "title": "Moksha Sankalp Sewa – Complete Funeral & 13-Day Ritual Support",
    "description": "Moksha Sankalp Sewa: home and ghat pandit, hearse, documentation, asthi sanchayan & visarjan, Haridwar support, brahmin bhoj, samagri and complete 10th–13th day ritual coordination with a dedicated sewa coordinator. Request with Moksha Voyage.",
    "content": {
      "slug": "moksha-sankalp-sewa",
      "schema": {
        "name": "Moksha Sankalp Sewa",
        "serviceType": "Complete funeral and 13-day ritual support"
      },
      "hero": {
        "eyebrow": "Our Sewa Packages",
        "title": {
          "before": "Moksha ",
          "accent": "Sankalp",
          "after": " Sewa"
        },
        "lotus": "sankalp",
        "tagline": "Complete Funeral & 13-Day Ritual Support",
        "text": "A comprehensive, tradition-aligned service that ensures a dignified cremation, all post-cremation rituals and complete 13-day samagri, ritual coordination and family support.",
        "photo": "/images/sewa/moksha-sankalp/hero.webp",
        "photoAlt": "A pandit ji performing a puja with diya, incense and flowers while a family prays with folded hands at the ghats at sunrise"
      },
      "inclusions": {
        "title": "Package Inclusions",
        "badge": "Complete Funeral, Rituals & 13-Day Coordination",
        "items": [
          {
            "icon": "home",
            "title": "Home Pandit Support",
            "text": "Initial rites, guidance and ritual performance at home"
          },
          {
            "icon": "temple",
            "title": "Ghat Pandit Support",
            "text": "Complete cremation rituals at the cremation ghat"
          },
          {
            "icon": "users-three",
            "title": "Sewa Coordinator",
            "text": "Single point of contact and end-to-end coordination"
          },
          {
            "icon": "file-lines",
            "title": "Documentation",
            "text": "Cremation permission, ID and related formalities"
          },
          {
            "icon": "car",
            "title": "Hearse / Funeral Vehicle",
            "text": "Dignified body transportation (within city)"
          },
          {
            "icon": "urn",
            "title": "Asthi Sanchayan & Visarjan",
            "text": "Collection of ashes and immersion with rituals"
          },
          {
            "icon": "calendar-plus",
            "title": "10th–13th Day Rituals",
            "text": "Complete coordination and support for daily rites and rituals"
          },
          {
            "icon": "users-three",
            "title": "Brahmin Bhoj",
            "text": "Arrangement for Brahmin bhoj (as per tradition)"
          },
          {
            "icon": "lotus",
            "title": "Ritual Kit & Samagri",
            "text": "All essential puja samagri and items as per rituals"
          },
          {
            "icon": "waves",
            "title": "Haridwar Support",
            "text": "Travel, rituals and pandit coordination for asthi visarjan (up to 6-seater)"
          },
          {
            "icon": "flower",
            "title": "Floral Arrangements",
            "text": "Dignified and relevant floral support (at home & ghat)"
          },
          {
            "icon": "clock-247",
            "title": "Family Assistance",
            "text": "Continuous guidance, on-ground help and emotional support"
          }
        ]
      },
      "howItWorks": {
        "title": "How Moksha Sankalp Sewa Works",
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Request",
              "Service"
            ]
          },
          {
            "icon": "clipboard-check",
            "lines": [
              "Confirm",
              "Details"
            ]
          },
          {
            "icon": "calendar-check",
            "lines": [
              "Plan Rituals",
              "& Schedule"
            ]
          },
          {
            "icon": "flame",
            "lines": [
              "Cremation &",
              "Post-Ritual Support"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Complete 13-Day",
              "Rituals & Family Care"
            ]
          }
        ]
      },
      "whyChoose": {
        "title": [
          "Why Choose",
          "Moksha Sankalp",
          "Sewa?"
        ],
        "items": [
          {
            "icon": "lotus",
            "lines": [
              "Complete",
              "Ritual Coverage"
            ]
          },
          {
            "icon": "shield-check",
            "lines": [
              "Tradition-Aligned",
              "& Authentic"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Experienced",
              "Coordination Team"
            ]
          },
          {
            "icon": "hands-heart",
            "lines": [
              "Respectful &",
              "Compassionate Care"
            ]
          },
          {
            "icon": "clock-247",
            "lines": [
              "Continuous",
              "Support"
            ]
          }
        ]
      },
      "form": {
        "title": "Request Moksha Sankalp Sewa",
        "subtitle": "Complete Ritual Support with Care & Coordination",
        "lotusColor": "white",
        "divider": false,
        "titleSize": 19.8,
        "subtitleSize": 12.6,
        "consent": true,
        "locations": [
          "Delhi",
          "Noida",
          "Greater Noida",
          "Ghaziabad",
          "Gurugram",
          "Faridabad",
          "Other (NCR)"
        ],
        "submit": "Request Service",
        "subject": "Moksha Sankalp Sewa Request"
      }
    }
  },
  {
    "key": "serviceSammanSewa",
    "slug": "samman-sewa",
    "template": "sewa",
    "title": "Samman Sewa – Essential Funeral Service",
    "description": "Samman Sewa: home and ghat pandit, hearse, documentation, ritual kit, floral arrangement, on-ground assistance and a 24×7 helpline — 12 essential services on the cremation day with a dedicated sewa coordinator. Request with Moksha Voyage.",
    "content": {
      "slug": "samman-sewa",
      "schema": {
        "name": "Samman Sewa",
        "serviceType": "Essential funeral service on the cremation day"
      },
      "hero": {
        "eyebrow": "Our Sewa Packages",
        "title": {
          "before": "Samman ",
          "accent": "Sewa",
          "after": ""
        },
        "lotus": "sankalp",
        "tagline": "Essential Funeral Service",
        "text": "A dignified and respectful cremation-day service that takes care of all essential rituals, arrangements and family support with compassion and complete coordination.",
        "photo": "/images/sewa/samman/hero.webp",
        "photoAlt": "A pandit ji performing a puja with diya and incense while a family prays with folded hands at the ghats"
      },
      "inclusions": {
        "title": "Package Inclusions",
        "badge": "12 Essential Services on the Cremation Day",
        "items": [
          {
            "icon": "home",
            "title": "Home Pandit Support",
            "text": "Initial rites and guidance at home"
          },
          {
            "icon": "temple",
            "title": "Ghat Pandit Support",
            "text": "Complete cremation rituals at the ghat"
          },
          {
            "icon": "users-three",
            "title": "Sewa Coordinator",
            "text": "Single point of contact and on-ground support"
          },
          {
            "icon": "file-lines",
            "title": "Documentation",
            "text": "Cremation permission, ID and related formalities"
          },
          {
            "icon": "car",
            "title": "Hearse / Funeral Vehicle",
            "text": "Dignified body transportation (1 local trip within city)"
          },
          {
            "icon": "diya",
            "title": "Ritual Kit",
            "text": "All essential puja samagri and items"
          },
          {
            "icon": "urn",
            "title": "Asthi Sanchayan Readiness",
            "text": "Guidance and support for ash collection"
          },
          {
            "icon": "headset",
            "title": "Family Guidance",
            "text": "Step-by-step support and ritual coordination"
          },
          {
            "icon": "users-three",
            "title": "On-Ground Assistance",
            "text": "Support at home, hospital and cremation site"
          },
          {
            "icon": "clock-247",
            "title": "24×7 Helpline",
            "text": "Continuous assistance and quick response"
          },
          {
            "icon": "flower",
            "title": "Floral Arrangement",
            "text": "Basic and dignified floral support"
          },
          {
            "icon": "hands-heart",
            "title": "Post-Cremation Support",
            "text": "Guidance for next rituals (Day 2–13)"
          }
        ]
      },
      "howItWorks": {
        "title": "How Samman Sewa Works",
        "steps": [
          {
            "icon": "phone",
            "lines": [
              "Request",
              "Service"
            ]
          },
          {
            "icon": "clipboard-check",
            "lines": [
              "Confirm",
              "Details"
            ]
          },
          {
            "icon": "calendar-check",
            "lines": [
              "Arrange Rituals",
              "& Logistics"
            ]
          },
          {
            "icon": "flame",
            "lines": [
              "Cremation &",
              "Ritual Support"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Next Step",
              "Guidance"
            ]
          }
        ]
      },
      "whyChoose": {
        "title": [
          "Why Choose",
          "Samman Sewa?"
        ],
        "items": [
          {
            "icon": "lotus",
            "lines": [
              "Dignified &",
              "Respectful Care"
            ]
          },
          {
            "icon": "calendar-check",
            "lines": [
              "All Essentials",
              "in One Package"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Experienced",
              "Coordination Team"
            ]
          },
          {
            "icon": "shield-check",
            "lines": [
              "Tradition-Aligned",
              "Rituals"
            ]
          },
          {
            "icon": "clock-247",
            "lines": [
              "24×7",
              "Support"
            ]
          }
        ]
      },
      "form": {
        "title": "Book Samman Sewa",
        "subtitle": "Essential Funeral Service",
        "locations": [
          "Delhi",
          "Noida",
          "Greater Noida",
          "Ghaziabad",
          "Gurugram",
          "Faridabad",
          "Other (NCR)"
        ],
        "submit": "Request Samman Sewa",
        "subject": "Samman Sewa Request"
      }
    }
  },
  {
    "key": "serviceShraddhaSewa",
    "slug": "shraddha-sewa",
    "template": "sewa",
    "title": "Shraddha Sewa – Enhanced Funeral Service",
    "description": "Shraddha Sewa: home and ghat pandit, hearse, documentation, ritual kit, Asthi Sanchayan and Asthi Visarjan with pandit support, 10th–13th day ritual guidance, floral support and a 24×7 helpline with a dedicated sewa coordinator. Request with Moksha Voyage.",
    "content": {
      "slug": "shraddha-sewa",
      "schema": {
        "name": "Shraddha Sewa",
        "serviceType": "Enhanced funeral service: cremation to Asthi Visarjan"
      },
      "fitHeight": 1116,
      "hero": {
        "eyebrow": "Our Sewa Packages",
        "eyebrowLine": false,
        "title": {
          "before": "Shraddha ",
          "accent": "Sewa",
          "after": ""
        },
        "lotus": "shraddha",
        "tagline": "Enhanced Funeral Service",
        "text": "A more comprehensive and thoughtful support that takes care of the cremation, post-cremation rituals and key ceremonies with complete coordination.",
        "photo": "/images/sewa/shraddha/hero.webp",
        "photoAlt": "A family consoling an elderly mother who prays with folded hands beside a brass kalash and incense at the ghats at sunrise",
        "layout": {
          "padTop": 60,
          "titleSize": 66,
          "taglineTracking": 0.42,
          "textSize": 17.5,
          "textWidth": 650,
          "brushWidth": 270
        }
      },
      "features": [
        {
          "icon": "lotus",
          "lines": [
            "Complete",
            "Ritual Support"
          ]
        },
        {
          "icon": "users-three",
          "lines": [
            "Family",
            "Assistance"
          ]
        },
        {
          "icon": "calendar-clock",
          "lines": [
            "End-to-End",
            "Coordination"
          ]
        },
        {
          "icon": "shield-check",
          "lines": [
            "Tradition-Aligned",
            "Services"
          ]
        },
        {
          "icon": "hands-heart",
          "lines": [
            "Compassionate",
            "Care"
          ]
        }
      ],
      "inclusions": {
        "title": "Package Inclusions",
        "badge": "Everything in Samman Sewa + Extended Ritual Support",
        "style": "panel",
        "items": [
          {
            "icon": "home",
            "title": "Home Pandit Support",
            "text": "Initial rites and guidance at home"
          },
          {
            "icon": "temple",
            "title": "Ghat Pandit Support",
            "text": "Complete cremation rituals at the ghat"
          },
          {
            "icon": "users-three",
            "title": "Sewa Coordinator",
            "text": "Single point of contact and on-ground support"
          },
          {
            "icon": "file-lines",
            "title": "Documentation",
            "text": "Cremation permission, ID and related formalities"
          },
          {
            "icon": "car",
            "title": "Hearse / Funeral Vehicle",
            "text": "Dignified body transportation"
          },
          {
            "icon": "diya",
            "title": "Ritual Kit",
            "text": "All essential puja samagri and items"
          },
          {
            "icon": "urn",
            "title": "Asthi Sanchayan",
            "text": "Collection of ashes with proper rituals"
          },
          {
            "icon": "waves",
            "title": "Asthi Visarjan",
            "text": "Coordination for immersion with pandit support"
          },
          {
            "icon": "calendar-check",
            "title": "10th–13th Day Rituals",
            "text": "Guidance and coordination for post-cremation rites"
          },
          {
            "icon": "flower",
            "title": "Floral Support",
            "text": "Essential floral arrangements as required"
          },
          {
            "icon": "headset",
            "title": "24×7 Helpline Support",
            "text": "Continuous assistance and quick response"
          },
          {
            "icon": "users-three",
            "title": "Family Assistance",
            "text": "Guidance, handling formalities and local coordination"
          }
        ]
      },
      "howItWorks": {
        "title": "How Shraddha Sewa Works",
        "steps": [
          {
            "icon": "headset",
            "lines": [
              "Request",
              "Service"
            ]
          },
          {
            "icon": "clipboard-check",
            "lines": [
              "Confirm",
              "Details"
            ]
          },
          {
            "icon": "calendar-check",
            "lines": [
              "Plan Rituals",
              "& Schedule"
            ]
          },
          {
            "icon": "car",
            "lines": [
              "Cremation &",
              "Post-Ritual Support"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Completion &",
              "Family Care"
            ]
          }
        ]
      },
      "whyChoose": {
        "title": [
          "Why Choose",
          "Shraddha Sewa?"
        ],
        "lotus": true,
        "itemLayout": "inline",
        "items": [
          {
            "icon": "award",
            "lines": [
              "Complete &",
              "Organised Support"
            ]
          },
          {
            "icon": "users-three",
            "lines": [
              "Experienced",
              "Coordination Team"
            ]
          },
          {
            "icon": "hands-heart",
            "lines": [
              "Compassionate &",
              "Respectful Care"
            ]
          },
          {
            "icon": "shield-check",
            "lines": [
              "Tradition-Aligned",
              "Rituals"
            ]
          },
          {
            "icon": "clock-247",
            "lines": [
              "24×7",
              "Assistance"
            ]
          }
        ]
      },
      "bottomArt": "/images/sewa/shraddha/ghats-strip.webp",
      "form": {
        "title": "Book Shraddha Sewa",
        "subtitle": "Request a call-back for service coordination",
        "lotusColor": "white",
        "titleSize": 25,
        "subtitleSize": 14,
        "divider": false,
        "locationLabel": "Cremation Location (City / Area)",
        "locations": [
          "Delhi",
          "Noida",
          "Greater Noida",
          "Ghaziabad",
          "Gurugram",
          "Faridabad",
          "Other (NCR)"
        ],
        "dateLabel": "Preferred Date",
        "consent": true,
        "submit": "Request Service",
        "subject": "Shraddha Sewa Request"
      }
    }
  }
];
