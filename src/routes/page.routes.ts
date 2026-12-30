import { Request, Response, Router } from 'express';
import { body } from 'express-validator';
import { validateRequest } from '../middlewares/validate.middleware';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { asyncHandler } from '../utils/async-handler';
import { AppError } from '../utils/app-error';
import { successResponse } from '../utils/api-response';
import Page from '../models/page.model';
import { normalizeCityPages } from '../models/city-page.schema';
import Settings from '../models/settings.model';
import { ComponentContentModel } from '../models/component-content.model';
import { mapItemsToAliases, preserveImageShapes } from '../utils/cms-items';
import { isObjectIdString } from '../utils/object-id';
import { escapeRegex } from '../utils/escape-regex';
import { pick } from '../utils/pick';
import { mergePageSeo } from '../utils/page-seo';

const PAGE_EDITABLE_FIELDS = [
  'configKey', 'pageName', 'title', 'slug', 'status', 'visibility',
  'author', 'updatedBy', 'sections', 'seo', 'scripts',
] as const;

const CONFIG_KEY_TO_PAGE_SLUG: Record<string, string> = {
  landingPage: 'home',
  aboutPage: 'about',
  turnkeyPage: 'turnkey',
  consultancyPage: 'consultancy',
  solutionsPage: 'solutions',
  productsPage: 'product',
  projectsPage: 'projects',
  blogPage: 'blog',
  careersPage: 'career',
  contactPage: 'contact',
  enquiryPage: 'enquiry',
  privacyPolicyPage: 'policy',
  termsAndConditionsPage: 'policy',
  disclaimerPage: 'policy',
  refundPolicyPage: 'policy',
};

export const pageRouter = Router();

/**
 * Public lookup accepts friendly keys and resolves them to canonical CMS records.
 */
const PAGE_SLUG_ALIASES: Record<string, string> = {
  home: '/',
  about: '/about-us',
  'about-us': '/about-us',
  turnkey: '/turnkey',
  'turnkey-solutions': '/turnkey',
  consultancy: '/consultancy',
  solutions: '/solutions',
  'custom-solutions': '/solutions',
  products: '/products',
  projects: '/projects-and-clients',
  'projects-and-clients': '/projects-and-clients',
  blog: '/blog',
  career: '/career',
  careers: '/career',
  contact: '/contact',
  'contact-us': '/contact',
  enquiry: '/enquiry',
  'privacy-policy': '/privacy-policy',
  'terms-and-conditions': '/terms-and-conditions',
  disclaimer: '/disclaimer',
  'refund-policy': '/refund-policy',
};

const resolveSlugCandidates = (rawSlug: string): string[] => {
  const slug = decodeURIComponent(rawSlug).replace(/\/+$/, '');
  const trimmed = slug.startsWith('/') ? slug : `/${slug}`;
  const candidates = [
    rawSlug,
    slug,
    trimmed,
    PAGE_SLUG_ALIASES[slug],
    PAGE_SLUG_ALIASES[trimmed.replace(/^\//, '')],
    PAGE_SLUG_ALIASES[rawSlug],
  ].filter((value): value is string => Boolean(value));

  return [...new Set(candidates)];
};

pageRouter.get('/:slug', asyncHandler(async (req: Request, res: Response) => {
  const candidates = resolveSlugCandidates(req.params.slug);
  const page = await Page.findOne({
    isDeleted: { $ne: true },
    $or: [
      { slug: { $in: candidates } },
      { configKey: req.params.slug },
      { pageName: new RegExp('^' + escapeRegex(req.params.slug) + '$', 'i') },
    ],
  });
  if (!page) throw new AppError(404, 'Page not found');
  successResponse(res, page, "Page retrieved");
}));

// Full page list (all seeded CMS pages) - accessible for both storefront and admin
pageRouter.get('/', asyncHandler(async (req: Request, res: Response) => {
  const includeDeleted = req.query.includeDeleted === '1' || req.query.deleted === 'true';
  const filter = includeDeleted ? {} : { isDeleted: { $ne: true } };
  const pages = await Page.find(filter).sort({ pageName: 1 }).lean();
  successResponse(res, pages, "Pages retrieved");
}));

pageRouter.use(authMiddleware, adminMiddleware);

pageRouter.post(
  '/',
  [
    body('pageName').optional().notEmpty().withMessage('Page name is required'),
    body('slug').optional().notEmpty().withMessage('URL Slug is required'),
  ],
  validateRequest,
  asyncHandler(async (req: Request, res: Response) => {
    const payload = {
      ...req.body,
      pageName: req.body.pageName || req.body.title || 'Untitled Page',
      slug: req.body.slug || '/' + (req.body.pageName || 'page').toLowerCase().replace(/\s+/g, '-'),
    };
    const newPage = await Page.create(payload);
    successResponse(res, newPage, "Page created with SEO controls", 201);
  })
);

pageRouter.put(
  '/:pageId',
  asyncHandler(async (req: Request, res: Response) => {
    const rawKey = req.params.pageId;
    const isMongoId = isObjectIdString(rawKey);

    const query = isMongoId
      ? { _id: rawKey }
      : {
          $or: [
            { configKey: rawKey },
            { slug: rawKey },
            { slug: rawKey.startsWith('/') ? rawKey : `/${rawKey}` },
            { pageName: new RegExp(`^${rawKey.replace(/[-_]/g, ' ')}$`, 'i') },
          ],
        };

    const cleanPayload = pick(req.body, PAGE_EDITABLE_FIELDS);
    if (cleanPayload.title && !cleanPayload.pageName) {
      cleanPayload.pageName = cleanPayload.title;
    }
    delete cleanPayload.title;

    // Keep the website's SEO fields (canonical / ogJson / schema) when the admin saves its own names
    if (cleanPayload.seo !== undefined) {
      const current: any = await Page.findOne(query).select('seo').lean();
      cleanPayload.seo = mergePageSeo(current?.seo, cleanPayload.seo);
    }

    const updatePayload: Record<string, any> = {
      ...cleanPayload,
      updatedAt: new Date(),
    };

    let updatedPage = await Page.findOneAndUpdate(query, { $set: updatePayload }, { new: true });

    if (!updatedPage) {
      // Upsert if not found
      const configKey = cleanPayload.configKey || rawKey;
      updatedPage = await Page.create({
        configKey,
        pageName: cleanPayload.pageName || rawKey,
        slug: cleanPayload.slug || (rawKey.startsWith('/') ? rawKey : `/${rawKey}`),
        status: cleanPayload.status || 'Published',
        visibility: cleanPayload.visibility || 'Public',
        author: cleanPayload.author || 'Admin',
        updatedBy: cleanPayload.updatedBy || 'Admin',
        sections: cleanPayload.sections || [],
        seo: cleanPayload.seo || {},
        ...cleanPayload,
      });
    }

    // Also sync to Settings collection under website: 'ensis'
    try {
      const configKey = updatedPage.configKey || req.body.configKey || rawKey;
      if (configKey) {
        const pageSettingsData = {
          title: updatedPage.pageName,
          slug: updatedPage.slug,
          status: updatedPage.status || 'Published',
          visibility: updatedPage.visibility || 'Public',
          author: updatedPage.author || 'Admin',
          updatedBy: updatedPage.updatedBy || 'Admin',
          lastUpdated: new Date().toISOString(),
          seo: updatedPage.seo,
          sections: updatedPage.sections,
        };

        await Settings.findOneAndUpdate(
          { website: 'ensis' },
          {
            $set: {
              [`data.${configKey}`]: pageSettingsData,
            },
          },
          { upsert: true, new: true }
        );

        // Also sync/upsert to ComponentContent collection for full backwards and storefront synchronization
        const POLICY_COMP_KEYS: Record<string, string> = {
          privacyPolicyPage: 'policy.privacy',
          refundPolicyPage: 'policy.refund',
          disclaimerPage: 'policy.disclaimer',
          termsAndConditionsPage: 'policy.terms',
        };

        const targetPolicyCompKey = POLICY_COMP_KEYS[configKey];
        if (targetPolicyCompKey && Array.isArray(updatedPage.sections)) {
          const existingComp = await ComponentContentModel.findOne({ key: targetPolicyCompKey });
          const previousSections: any[] = Array.isArray(existingComp?.data?.sections) ? existingComp.data.sections : [];

          const heroSec = updatedPage.sections.find(
            (sec: any) =>
              sec.key?.includes('hero') ||
              sec.componentKey?.includes('hero') ||
              sec.key?.includes('banner') ||
              sec.bannerImage ||
              sec.backgroundImage
          );
          const clauseSource = updatedPage.sections.filter(
            (sec: any) => sec !== heroSec
          );
          const sectionsToProcess = clauseSource.length > 0 ? clauseSource : updatedPage.sections;

          const storefrontSections = sectionsToProcess.map((sec: any, i: number) => {
            const prev = previousSections[i] || {};
            const rawTitle = sec.title || prev.title || '';
            const cleanTitle = String(rawTitle).replace(/^\s*\d+[.)]\s*/, '');
            const id = sec.data?.id || prev.id || cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `section-${i + 1}`;
            const number = String(i + 1).padStart(2, '0');
            const text = sec.description || sec.text || prev.text || '';

            const entry: any = {
              ...prev,
              ...(sec.data || {}),
              id,
              number,
              title: cleanTitle,
              text,
            };

            if (sec.extra !== undefined) entry.extra = sec.extra;
            if (sec.extra2 !== undefined) entry.extra2 = sec.extra2;
            if (sec.icon !== undefined) entry.icon = sec.icon;
            if (sec.link !== undefined) {
              if (sec.link && (sec.link.label || sec.link.href)) {
                entry.link = { label: sec.link.label || '', href: sec.link.href || '' };
              } else if (sec.link === null || (sec.link && !sec.link.label && !sec.link.href)) {
                delete entry.link;
              }
            }

            if (Array.isArray(sec.cards)) {
              if (sec.cards.length === 0) {
                delete entry.cards;
              } else {
                entry.cards = sec.cards.map((c: any) => ({
                  icon: c.icon || 'file-text',
                  title: c.title || '',
                  text: c.text || c.description || '',
                }));
              }
            }

            if (Array.isArray(sec.checkItems)) {
              if (sec.checkItems.length === 0) {
                delete entry.checkItems;
              } else {
                entry.checkItems = sec.checkItems.map((ci: any) =>
                  typeof ci === 'string' ? ci : (ci.title || ci.text || ci.description || '')
                );
              }
            }

            if (Array.isArray(sec.bullets)) {
              if (sec.bullets.length === 0) {
                delete entry.bullets;
              } else {
                entry.bullets = sec.bullets.map((b: any) =>
                  typeof b === 'string' ? b : (b.title || b.text || b.description || '')
                );
              }
            }

            if (Array.isArray(sec.items) && !sec.cards && !sec.checkItems && !sec.bullets) {
              if (sec.items.length === 0) {
                if (entry.cards) delete entry.cards;
                if (entry.checkItems) delete entry.checkItems;
                if (entry.bullets) delete entry.bullets;
              } else {
                const hasCards = sec.items.some((it: any) => it.icon || it.description);
                const hadCards = Array.isArray(prev.cards) && prev.cards.length > 0;
                const isChecklist = (Array.isArray(prev.checkItems) && prev.checkItems.length > 0) || id.includes('eligibility') || id.includes('how-we-use');

                if (hadCards || (hasCards && !isChecklist)) {
                  entry.cards = sec.items.map((it: any, cIdx: number) => ({
                    icon: it.icon || prev.cards?.[cIdx]?.icon || 'file-text',
                    title: it.title || '',
                    text: it.description || it.text || '',
                  }));
                } else if (isChecklist) {
                  entry.checkItems = sec.items.map((it: any) => it.title || it.text || it.description || '');
                } else {
                  entry.bullets = sec.items.map((it: any) => it.title || it.text || it.description || '');
                }
              }
            }

            return entry;
          });

          const updateSet: Record<string, any> = {
            key: targetPolicyCompKey,
            label: updatedPage.pageName || targetPolicyCompKey,
            page: 'policy',
            isActive: updatedPage.status !== 'Draft',
            'data.sections': storefrontSections,
            'data.hero.lastUpdated': heroSec?.lastUpdated || new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
            'data.lastUpdated': heroSec?.lastUpdated || new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
          };

          const rawBanner =
            heroSec?.backgroundImage ||
            heroSec?.bannerImage ||
            (typeof heroSec?.image === 'object' ? heroSec.image?.imageUrl : heroSec?.image);
          if (rawBanner) {
            updateSet['data.hero.bannerImage'] = rawBanner;
            updateSet['data.hero.backgroundImage'] = rawBanner;
            updateSet['data.bannerImage'] = rawBanner;
            updateSet['data.backgroundImage'] = rawBanner;
          }
          if (heroSec?.title) updateSet['data.hero.title'] = heroSec.title;
          if (heroSec?.eyebrow) updateSet['data.hero.eyebrow'] = heroSec.eyebrow;
          if (heroSec?.subtitle || heroSec?.description) {
            updateSet['data.hero.subtitle'] = heroSec.subtitle || heroSec.description;
          }

          await ComponentContentModel.findOneAndUpdate(
            { key: targetPolicyCompKey },
            { $set: updateSet },
            { upsert: true }
          );
        } else if (Array.isArray(updatedPage.sections)) {
          const pageSlug = CONFIG_KEY_TO_PAGE_SLUG[configKey] || configKey.replace(/Page$/, '').toLowerCase();
          for (let idx = 0; idx < updatedPage.sections.length; idx++) {
            const section = updatedPage.sections[idx];
            // componentKey names the storefront record (e.g. privacy-content -> policy.privacy)
            let compKey = section.componentKey || section.key;
            if (!compKey) continue;
            if (!compKey.includes('.')) {
              compKey = `${pageSlug}.${compKey}`;
            }

            const existingComp = await ComponentContentModel.findOne({ key: compKey });

            const mergedData: Record<string, any> = {
              ...(existingComp?.data || {}),
              ...(section.data || {}),
              ...(section.title ? { title: section.title } : {}),
              ...(section.heading ? { heading: section.heading } : (section.title ? { heading: section.title } : {})),
              ...(section.subtitle ? { subtitle: section.subtitle } : {}),
              ...(section.description ? { description: section.description } : {}),
              ...(section.eyebrow ? { eyebrow: section.eyebrow } : {}),
              ...(section.highlight || section.highlightedText ? {
                highlight: section.highlight || section.highlightedText,
                highlightedText: section.highlight || section.highlightedText,
              } : {}),
              ...(section.buttonLabel ? {
                buttonLabel: section.buttonLabel,
                buttonText: section.buttonLabel,
                primaryBtnText: section.buttonLabel,
                primaryButtonText: section.buttonLabel,
              } : {}),
              ...(section.buttonHref ? {
                buttonHref: section.buttonHref,
                buttonPath: section.buttonHref,
                primaryBtnPath: section.buttonHref,
                primaryButtonHref: section.buttonHref,
              } : {}),
              ...(section.secondaryButtonLabel ? {
                secondaryButtonLabel: section.secondaryButtonLabel,
                secondaryBtnText: section.secondaryButtonLabel,
                secondaryButtonText: section.secondaryButtonLabel,
              } : {}),
              ...(section.secondaryButtonHref ? {
                secondaryButtonHref: section.secondaryButtonHref,
                secondaryBtnPath: section.secondaryButtonHref,
                secondaryButtonPath: section.secondaryButtonHref,
              } : {}),
              ...(section.image ? {
                image: typeof section.image === 'string' ? { imageUrl: section.image, alt: section.title || '' } : section.image,
                imageUrl: typeof section.image === 'string' ? section.image : section.image?.imageUrl,
                imageurl: typeof section.image === 'string' ? { imageUrl: section.image, alt: section.title || '' } : section.image,
                imageSrc: typeof section.image === 'string' ? section.image : section.image?.imageUrl,
                bgImage: section.image,
                bannerImage: section.image,
                backgroundImage: typeof section.image === 'string'
                  ? { imageUrl: section.image, alt: 'Background' }
                  : section.image,
              } : {}),
              ...(section.bgImage || section.backgroundImage || section.bannerImage ? {
                bgImage: section.bgImage || section.backgroundImage || section.bannerImage,
                bannerImage: section.bannerImage || section.backgroundImage || section.bgImage,
                backgroundImage: typeof (section.bgImage || section.backgroundImage || section.bannerImage) === 'string'
                  ? { imageUrl: section.bgImage || section.backgroundImage || section.bannerImage, alt: 'Background' }
                  : (section.bgImage || section.backgroundImage || section.bannerImage),
                image: section.bgImage || section.backgroundImage || section.bannerImage,
                imageUrl: typeof (section.bgImage || section.backgroundImage || section.bannerImage) === 'string'
                  ? (section.bgImage || section.backgroundImage || section.bannerImage)
                  : (section.bgImage || section.backgroundImage || section.bannerImage)?.imageUrl,
                imageSrc: typeof (section.bgImage || section.backgroundImage || section.bannerImage) === 'string'
                  ? (section.bgImage || section.backgroundImage || section.bannerImage)
                  : (section.bgImage || section.backgroundImage || section.bannerImage)?.imageUrl,
              } : {}),
              ...(section.icon ? {
                icon: section.icon,
                iconSrc: section.icon,
                iconImage: section.icon,
              } : {}),
              ...mapItemsToAliases(section.items, { ...(existingComp?.data || {}), ...(section.data || {}) }, section.itemsField),
              // The admin slide editor edits section.slides; the storefront hero reads data.slides
              ...(Array.isArray(section.slides) ? { slides: section.slides } : {}),
            };
                        if (compKey === 'career.banner') {
              if (section.backgroundImage) {
                mergedData.backgroundImage = typeof section.backgroundImage === 'string'
                  ? section.backgroundImage
                  : section.backgroundImage?.imageUrl;
                mergedData.bgImage = typeof section.backgroundImage === 'string'
                  ? { imageUrl: section.backgroundImage, alt: 'Career Banner' }
                  : section.backgroundImage;
                mergedData.bannerImage = typeof section.backgroundImage === 'string'
                  ? section.backgroundImage
                  : section.backgroundImage?.imageUrl;
                mergedData.imageUrl = mergedData.bannerImage;
                mergedData.imageSrc = mergedData.bannerImage;
              }
              if (section.ctaText) mergedData.ctaText = section.ctaText;
              if (section.ctaHref) mergedData.ctaHref = section.ctaHref;
              if (Array.isArray(section.headingLines)) mergedData.headingLines = section.headingLines;
              if (Array.isArray(section.highlights)) mergedData.highlights = section.highlights;
            }

            preserveImageShapes(mergedData, { ...(existingComp?.data || {}), ...(section.data || {}) });

            if (compKey === 'career.banner' && section.backgroundImage) {
              mergedData.backgroundImage = typeof section.backgroundImage === 'string'
                ? section.backgroundImage
                : section.backgroundImage?.imageUrl;
            }

            await ComponentContentModel.findOneAndUpdate(
              { key: compKey },
              {
                $set: {
                  key: compKey,
                  label: section.name || section.title || compKey,
                  page: pageSlug,
                  index: idx + 1,
                  isActive: section.enabled !== false,
                  data: mergedData,
                },
              },
              { upsert: true, new: true }
            );
          }
        }
      }
    } catch (syncErr) {
      console.warn('Failed to sync page to Settings / ComponentContent document:', syncErr);
    }

    successResponse(res, updatedPage, "Page settings updated");
  })
);

pageRouter.put(
  '/:slug/cities',
  authMiddleware,
  adminMiddleware,
  asyncHandler(async (req: Request, res: Response) => {
    const rawSlug = req.params.slug;
    const candidates = resolveSlugCandidates(rawSlug);
    const cities = normalizeCityPages(req.body?.cities);

    let page = await Page.findOne({
      isDeleted: { $ne: true },
      $or: [
        { slug: { $in: candidates } },
        { configKey: rawSlug },
        { pageName: new RegExp('^' + escapeRegex(rawSlug) + '$', 'i') },
      ],
    });

    if (!page) {
      const canonicalSlug = PAGE_SLUG_ALIASES[rawSlug.replace(/^\/+/, '')];
      if (!canonicalSlug) throw new AppError(404, 'Page not found');
      page = await Page.create({
        pageName: rawSlug,
        slug: canonicalSlug,
        cities,
      });
    } else {
      page.cities = cities;
      await page.save();
    }

    successResponse(res, page.cities || [], 'City pages updated');
  })
);

pageRouter.put(
  '/:pageId/components',
  asyncHandler(async (_req: Request, res: Response) => {
    successResponse(res, null, "Components updated");
  })
);

pageRouter.post(
  '/redirects',
  [
    body('oldUrl').notEmpty(),
    body('newUrl').notEmpty(),
    body('statusCode').optional().isIn([301, 302]).default(301),
  ],
  validateRequest,
  async (_req: Request, res: Response) => {
    successResponse(res, null, "Redirect created");
  }
);

// Soft-delete a page
pageRouter.delete(
  '/:pageId',
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const rawKey = req.params.pageId;
    const isMongoId = isObjectIdString(rawKey);
    const query = isMongoId
      ? { _id: rawKey }
      : {
          $or: [
            { configKey: rawKey },
            { slug: rawKey },
            { slug: rawKey.startsWith('/') ? rawKey : `/${rawKey}` },
            { pageName: new RegExp(`^${rawKey.replace(/[-_]/g, ' ')}$`, 'i') },
          ],
        };

    const page = await Page.findOneAndUpdate(
      query,
      { $set: { isDeleted: true, deletedAt: new Date(), deletedBy: (req.user as any)?.id || (req.user as any)?._id?.toString() || 'Admin' } },
      { new: true }
    );
    if (!page) throw new AppError(404, 'Page not found');
    successResponse(res, null, 'Page moved to deleted list');
  })
);

// Restore a soft-deleted page
pageRouter.post(
  '/:pageId/restore',
  asyncHandler(async (req: Request, res: Response) => {
    const rawKey = req.params.pageId;
    const isMongoId = isObjectIdString(rawKey);
    const query = isMongoId
      ? { _id: rawKey }
      : {
          $or: [
            { configKey: rawKey },
            { slug: rawKey },
            { slug: rawKey.startsWith('/') ? rawKey : `/${rawKey}` },
            { pageName: new RegExp(`^${rawKey.replace(/[-_]/g, ' ')}$`, 'i') },
          ],
        };

    const page = await Page.findOneAndUpdate(
      query,
      { $set: { isDeleted: false, deletedAt: null, deletedBy: null } },
      { new: true }
    );
    if (!page) throw new AppError(404, 'Page not found');
    successResponse(res, page, 'Page restored successfully');
  })
);

export default pageRouter;
