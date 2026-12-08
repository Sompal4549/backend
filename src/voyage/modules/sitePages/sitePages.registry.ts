import { ApiError } from "../../utils/ApiError";
import { PageDef } from "./sitePages.fields";
import { siteLayoutPage } from "./definitions/siteLayout";
import { termsPage } from "./definitions/terms";
import { aboutUsPage } from "./definitions/aboutUs";
import { servicesPage } from "./definitions/services";
import { internationalPage } from "./definitions/international";
import { preBookingPage } from "./definitions/preBooking";
import { preBookingRegistrationPage } from "./definitions/preBookingRegistration";
import { serviceAreasPage } from "./definitions/serviceAreas";
import { resourcesPage } from "./definitions/resources";
import { mediaSocialReelsPage } from "./definitions/mediaSocialReels";
import { mediaAndVolunteerPages } from "./definitions/mediaAndVolunteerPages";
import { contactUsPage } from "./definitions/contactUs";
import { donatePage } from "./definitions/donate";
import { grievanceRedressalPage } from "./definitions/grievanceRedressal";
import { privacyPolicyPage } from "./definitions/privacyPolicy";
import { servicePages } from "./definitions/servicePages";
import { transportationPage, travelPage } from "./definitions/serviceCustomPages";
import { blogDetailPage } from "./definitions/blogDetail";
import { landingPages } from "./definitions/landing";
import { SEO_STRATEGY, pageSchema } from "./seoStrategy";

/**
 * Every website page managed here (the Home page has its own module, ../home2), in the order
 * Pages & CMS lists them. A page's key is used in the API URLs: /api/cms/pages/<key> (admin)
 * and /api/website/pages/<key> (website).
 */
export const SITE_PAGES: PageDef[] = [
  aboutUsPage,
  servicesPage,
  internationalPage,
  preBookingPage,
  preBookingRegistrationPage,
  donatePage,
  serviceAreasPage,
  resourcesPage,
  // Media Archive → Social Media & Reels (its posts / news come from Admin → Media Feed)
  mediaSocialReelsPage,
  ...mediaAndVolunteerPages,
  contactUsPage,
  grievanceRedressalPage,
  privacyPolicyPage,
  siteLayoutPage,
  termsPage,
  // the individual service pages (/services/<slug>). /services/transportation-repatriation is an older copy of the
  // Transportation & Repatriation page that nothing links to: only the main page is edited here.
  transportationPage,
  ...servicePages.filter((p) => p.key !== "serviceTransportationRepatriation"),
  travelPage,
  // the blog (/blog/<slug>): every article is an item of this one page
  blogDetailPage,
  // the keyword strategy's new pages: area pages, cremation grounds, service / cost pages, UK pages and the Hindi pages
  ...landingPages,
];

/** The service pages made with the website's templates: the page itself writes their Service schema (the Transportation page is custom) */
const TEMPLATE_SERVICE_KEYS = new Set(servicePages.map((p) => p.key).filter((key) => key !== "serviceTransportationAndRepatriation"));
export const hasOwnService = (key: string): boolean => TEMPLATE_SERVICE_KEYS.has(key);

/** Each page's starting SEO as the page definitions wrote it, before the keyword strategy (seoStrategy.upgrade.ts compares saved records with it) */
export const LEGACY_PAGE_SEO: Record<string, Record<string, unknown>> = Object.fromEntries(SITE_PAGES.map((p) => [p.key, { ...p.seo }]));

// The keyword strategy (seoStrategy.ts) is the starting SEO of the pages it covers: a page without a record yet, and "Reset to Website Content"
for (const page of SITE_PAGES) {
  const strategy = SEO_STRATEGY[page.key];
  if (!strategy) continue;
  page.seo = { ...page.seo, ...strategy };
  // Service + BreadcrumbList schema, where the page has no schema of its own (Pre-Booking already has one). The service pages
  // built from the website's templates write their own Service schema in the page: they only get the BreadcrumbList.
  if (!page.seo.schemaMarkup) page.seo.schemaMarkup = pageSchema(page.path, strategy.h1Tag, strategy.metaDescription, hasOwnService(page.key) ? false : page.key !== "resources");
}

export const SITE_PAGE_KEYS = SITE_PAGES.map((p) => p.key);

export const getPageDef = (key: string): PageDef => {
  const def = SITE_PAGES.find((p) => p.key === key);
  if (!def) throw ApiError.notFound("Page not found.");
  return def;
};
