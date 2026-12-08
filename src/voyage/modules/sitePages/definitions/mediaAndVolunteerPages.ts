import { page, section, text } from "../sitePages.fields";

const makeCmsPage = (cfg: {
  key: string;
  title: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  heading: string;
  intro: string;
}) =>
  page({
    key: cfg.key,
    title: cfg.title,
    path: cfg.path,
    seo: {
      metaTitle: cfg.metaTitle,
      metaDescription: cfg.metaDescription,
      h1Tag: cfg.heading,
      breadcrumbName: cfg.title,
    },
    sections: {
      hero: section({
        name: "Hero & Page Intro",
        fields: {
          eyebrow: text(80),
          title: text(140),
          intro: text(400),
        },
        defaults: {
          eyebrow: cfg.eyebrow,
          title: cfg.heading,
          intro: cfg.intro,
        },
      }),
    },
  });

export const volunteerPage = makeCmsPage({
  key: "volunteer",
  title: "Volunteer – Moksha Voyage",
  path: "/volunteer",
  metaTitle: "Become a Volunteer | Moksha Voyage",
  metaDescription:
    "Join Moksha Voyage as a volunteer to support families with compassionate funeral, documentation, and ritual coordination.",
  eyebrow: "JOIN OUR MISSION",
  heading: "Become a Volunteer",
  intro: "Stand beside families in their hardest hours with compassion, dignity, and quiet service.",
});

export const mediaPage = makeCmsPage({
  key: "media",
  title: "Media & Press – Moksha Voyage",
  path: "/media",
  metaTitle: "Media & Press | Moksha Voyage",
  metaDescription:
    "Explore press coverage, television bulletins, radio, podcasts, and social media reels featuring Moksha Voyage.",
  eyebrow: "MEDIA ARCHIVE",
  heading: "Moksha Voyage in the Media",
  intro: "Press reports, television bulletins, radio features, podcasts, and community stories.",
});

export const mediaTvVideoPage = makeCmsPage({
  key: "mediaTvVideo",
  title: "Media – TV & Video Coverage",
  path: "/media/tv-video",
  metaTitle: "TV & Video Coverage | Moksha Voyage",
  metaDescription:
    "Watch television bulletins and online video reports on Moksha Voyage and funeral pre-planning.",
  eyebrow: "TELEVISION & VIDEO",
  heading: "TV & Video Coverage",
  intro: "Television bulletins and video stories featuring Moksha Voyage.",
});

export const mediaPodcastPage = makeCmsPage({
  key: "mediaPodcast",
  title: "Media – Podcasts & Audio",
  path: "/media/podcast",
  metaTitle: "Podcasts & Audio Coverage | Moksha Voyage",
  metaDescription:
    "Listen to podcasts and radio features discussing Moksha Voyage and dignified funeral care.",
  eyebrow: "PODCASTS & RADIO",
  heading: "Audio & Podcast Coverage",
  intro: "Conversations, radio interviews, and podcast features about Moksha Voyage.",
});

export const mediaEnquiriesPage = makeCmsPage({
  key: "mediaEnquiries",
  title: "Media Enquiries",
  path: "/media/enquiries",
  metaTitle: "Press & Media Enquiries | Moksha Voyage",
  metaDescription:
    "Submit press, interview, or media coverage enquiries to the Moksha Voyage communications desk.",
  eyebrow: "PRESS DESK",
  heading: "Media & Press Enquiries",
  intro: "Reach our media desk for interviews, press materials, and verified coverage links.",
});

export const onlineNewsPage = makeCmsPage({
  key: "onlineNews",
  title: "Online News Coverage",
  path: "/online-news",
  metaTitle: "Moksha Voyage in the News | Digital News Coverage",
  metaDescription:
    "Read national and regional online news reports on Moksha Voyage's dignified last rites, cremation, and repatriation support.",
  eyebrow: "DIGITAL NEWS COVERAGE",
  heading: "Moksha Voyage in the News",
  intro: "Read national and regional online news reports on Moksha Voyage.",
});

export const newspapersPage = makeCmsPage({
  key: "newspapers",
  title: "Moksha in the Newspapers",
  path: "/media/newspapers",
  metaTitle: "Moksha in the Newspapers | Moksha Voyage",
  metaDescription:
    "Read newspaper coverage and media reports of Moksha Voyage across national and regional publications.",
  eyebrow: "NEWSPAPER COVERAGE",
  heading: "Moksha in the Newspapers",
  intro: "Read newspaper coverage of Moksha Voyage across national and regional editions.",
});

export const audioPodcastsPage = makeCmsPage({
  key: "audioPodcasts",
  title: "Audio & Podcasts",
  path: "/audio-podcasts",
  metaTitle: "Audio & Podcasts | Moksha Voyage",
  metaDescription:
    "Listen to audio coverage and conversations about advance funeral planning on Moksha Voyage.",
  eyebrow: "AUDIO & PODCASTS",
  heading: "Moksha Voyage in Audio",
  intro: "Listen to podcasts, radio features, and conversations about Moksha Voyage.",
});

export const tvVideoPage = makeCmsPage({
  key: "tvVideo",
  title: "TV & Video Coverage",
  path: "/tv-video",
  metaTitle: "TV & Video Coverage | Moksha Voyage",
  metaDescription:
    "Watch television bulletins and online video reports on Moksha Voyage and funeral pre-planning.",
  eyebrow: "TV & VIDEO COVERAGE",
  heading: "Television & Video Bulletins",
  intro: "Watch television reports and video stories about Moksha Voyage.",
});

export const digitalCoveragePage = makeCmsPage({
  key: "digitalCoverage",
  title: "Digital News Coverage",
  path: "/digital-coverage",
  metaTitle: "Digital News Coverage | Moksha Voyage",
  metaDescription:
    "Read national and regional news reports on Moksha Voyage from leading English and Hindi publications.",
  eyebrow: "DIGITAL COVERAGE",
  heading: "Digital News Coverage",
  intro: "Reports from national and regional digital news publications.",
});

export const businessMediaPage = makeCmsPage({
  key: "businessMedia",
  title: "Business Media Coverage",
  path: "/business-media",
  metaTitle: "Business Media | Moksha Voyage",
  metaDescription:
    "Explore business press coverage and industry features on Moksha Voyage.",
  eyebrow: "BUSINESS MEDIA COVERAGE",
  heading: "Moksha Voyage in Business Media",
  intro: "Explore how business and startup publications covered Moksha Voyage.",
});

export const mediaAndVolunteerPages = [
  volunteerPage,
  mediaPage,
  mediaTvVideoPage,
  mediaPodcastPage,
  mediaEnquiriesPage,
  onlineNewsPage,
  newspapersPage,
  audioPodcastsPage,
  tvVideoPage,
  digitalCoveragePage,
  businessMediaPage,
];

