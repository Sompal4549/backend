import express, { Request, Response, NextFunction } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { randomUUID } from 'crypto';
import { config } from './config/app.config';
import './plugins/activity-log.plugin';
import { authRouter } from './routes/auth.routes';
import { productRouter } from './routes/product.routes';
import { wishlistRouter } from './routes/wishlist.routes';
import { reviewRouter } from './routes/review.routes';
import { orderRouter } from './routes/order.routes';
import { cartRouter } from './routes/cart.routes';
import { profileRouter } from './routes/profile.routes';
import { mediaRouter } from './routes/media.routes';
import { adminRouter } from './routes/admin.routes';
import { categoryRouter } from './routes/category.routes';
import { componentContentRouter } from './routes/component-content.routes';
import { navigationRouter } from './routes/navigation.routes';
import { footerRouter } from './routes/footer.routes';
import { uploadRouter } from './routes/upload.routes';
import { paymentRouter } from './routes/payment.routes';
import { blogRouter } from './routes/blog.routes';
import { newsletterRouter } from './routes/newsletter.routes';
import { pageRouter } from './routes/page.routes';
import { projectRouter } from './routes/project.routes';
import { careerRouter } from './routes/career.routes';
import { enquiryRouter } from './routes/enquiry.routes';
import { errorHandler } from './middlewares/error.middleware';
import { notFoundHandler } from './middlewares/not-found.middleware';
import { swaggerDocument } from './config/swagger.config';
import swaggerUi from 'swagger-ui-express';
import seoRoutes from "./routes/seo.routes";
import seoAuditRouter from "./modules/seoAudit/seoAudit.routes";
import { socialRouter } from './routes/sociallink.routes';
import { applicationRouter } from './routes/application.routes';
import { activityLogRouter } from './routes/activity-log.routes';
import { leadRouter } from './routes/lead.routes';
import { dashboardRouter, enquiryListRouter } from './routes/dashboard.routes';
import { solutionRouter } from './routes/solution.routes';
import { invoiceRouter } from './routes/invoice.routes';
import { verifyRouter } from './routes/verify';
import { verifyImageRouter } from './routes/verify-image.routes';
import { otpRouter } from './routes/otpRoutes';
import { analyticsRouter } from './routes/analytics.routes';
import { dropdownsRouter } from './routes/dropdowns.routes';
import { settingsRouter } from './routes/settings.routes';
import { faqRouter } from './routes/faq.routes';
import { casesRouter } from './routes/cases.routes';
import { rolesRouter } from './routes/role.routes';
import { redirectRouter } from './routes/redirect.routes';
import { gbpRouter } from './routes/gbp.routes';
import { websiteMediaRouter } from './routes/website-media.routes';
import { locationsRouter, crmCountriesRouter, crmStatesRouter } from './routes/locations.routes';
import { eventsRouter, stallsRouter, stallRatesRouter } from './routes/expo.routes';
import { systemServicesRouter } from './routes/system-services.routes';
import { notificationRouter } from './routes/notification.routes';
import { usersRouter } from './routes/users.routes';
import { feedbackRouter } from './routes/feedback.routes';
import { crmRouter } from './modules/crm/crm.routes';
import { crmCreditNotesRouter } from './modules/crm/accounts/credit-notes.routes';
import { crmEstimatesRouter } from './modules/crm/quotations/estimates.routes';
import { lazyInfraRouter } from './modules/infrastructure/infra.permissions';
import { apiLimitsRouter } from './routes/api-limits.routes';
import { aiUsageRouter } from './routes/ai-usage.routes';
import { projectPlannerRouter } from './routes/project-planner.routes';
import { mountVoyage } from './voyage';

export const createApp = () => {
  const app = express();

  // Behind Nginx / proxy — use the visitor's IP (X-Forwarded-For)
  app.set('trust proxy', 1);

  app.disable('x-powered-by');

  // X-Request-Id on every request
  app.use((_req, res, next) => {
    res.setHeader('X-Request-Id', randomUUID());
    next();
  });

  // HTTP request logging
  app.use(morgan('tiny'));

  // CORS comes before the rate limiters: a 429 ("Too many attempts") must carry the CORS headers too, or the browser
  // shows it as a CORS error instead of the message.
  // ─── CORS — only the Ensis website and admin (plus localhost while developing) ─
  // Requests without an Origin (server-side fetches, curl, webhooks) are not CORS requests.
  const allowedOrigins = new Set(config.corsOrigin);
  const isAllowedOrigin = (origin?: string) => {
    if (!origin) return true;
    if (allowedOrigins.has(origin)) return true;
    if (/^https:\/\/([a-z0-9-]+\.)*ensis\.in$/i.test(origin)) return true;
    return !config.isProduction && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  };

  // Explicit preflight handler first: echoes the requested headers so that
  // Authorization / x-admin-page survive credentialed preflights.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method === 'OPTIONS') {
      const origin = req.headers.origin;
      if (origin && isAllowedOrigin(origin)) {
        res.header('Access-Control-Allow-Origin', origin);
        res.header('Vary', 'Origin');
        res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
        res.header('Access-Control-Allow-Headers', req.headers['access-control-request-headers'] || '*');
        res.header('Access-Control-Allow-Credentials', 'true');
      }
      // Without the headers the browser blocks the real request from an unknown site
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(
    cors({
      origin: (origin, callback) => callback(null, isAllowedOrigin(origin)),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    })
  );

  // ─── Global Rate Limiting ───────────────────────────────────────────────────
  // Applies to all requests; auth-heavy routes can add a stricter local limiter.
  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.GLOBAL_RATE_LIMIT_MAX || '300'),
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, statusCode: 429, message: 'Too many requests, please try again later.' },
  });
  app.use(globalLimiter);

  // Cache-Control: no-store on all API routes
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/v1', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // ─── Rate Limiting ──────────────────────────────────────────────────────────
  // ─── Security Headers ───────────────────────────────────────────────────────
  app.use(
    helmet({
      crossOriginResourcePolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  // Streamed replies (the chatbot's text/event-stream) are left uncompressed so each chunk reaches the browser at once
  app.use(
    compression({
      filter: (req, res) => !String(res.getHeader('Content-Type') ?? '').includes('text/event-stream') && compression.filter(req, res),
    })
  );

  // Infrastructure collector pushes are mounted before the global 50 MB parser: they carry their own 256 KB cap
  app.use(
    ['/api/v1/infrastructure/ingest', '/api/infrastructure/ingest'],
    lazyInfraRouter(() => import('./modules/infrastructure/infra.ingest.routes'), 'infraIngestRouter')
  );

  // ─── Body Parsers / Cookies ─────────────────────────────────────────────────
  app.use(cookieParser());
  app.use(
    express.json({
      limit: '100kb',
      verify: (req: any, _res, buf) => {
        // Capture raw body for signature verification in webhooks
        req.rawBody = buf;
      },
    })
  );
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Serve static files and docs early to bypass logic middleware and prevent path mangling
  // Swagger UI is disabled in production
  if (!config.isProduction) {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  }

  // ─── Static Uploads ─────────────────────────────────────────────────────────
  const allowCrossOrigin = (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  };
  app.use('/uploads', allowCrossOrigin, express.static(path.join(process.cwd(), 'uploads')));
  app.use('/uploads', allowCrossOrigin, express.static(path.join(process.cwd(), 'src', 'uploads')));
  app.use('/uploads', allowCrossOrigin, express.static(path.join(process.cwd(), 'backend', 'uploads')));

  // ─── AI Chatbot (Saumya), AI Calling, Message Templates — from Moksha Voyage (src/voyage) ───
  // Mounted before the legacy numeric-ID rewrite below: their paths carry phone numbers and IPs, which must stay as sent
  mountVoyage(app);

  /**
   * Middleware to handle legacy numeric ID mapping.
   * Automatically converts short numeric IDs (e.g., "123") into padded MongoDB-compatible Hex strings.
   * This ensures consistency between a frontend using numeric IDs and a MongoDB backend.
   */
  app.use((req, _res, next) => {
    const OBJECT_ID_PAD = '600000000000000000000000';

    const mapToObjectId = (id: any): string | any => {
      if (typeof id !== 'string') return id;
      const trimmed = id.trim();

      // Only pad if it's purely numeric and shorter than 24 characters
      if (/^\d+$/.test(trimmed) && trimmed.length < 24) {
        return OBJECT_ID_PAD.substring(0, 24 - trimmed.length) + trimmed;
      }
      return id;
    };

    // Resolve IDs in the URL path parameters
    if (req.url) {
      req.url = req.url.replace(/\/(\d+)(\/|\?|$)/g, (_, idStr, suffix) => {
        const resolved = mapToObjectId(idStr);
        return `/${resolved}${suffix}`;
      });
    }

    // Resolve IDs in the request body for standard entity fields
    if (req.body) {
      const commonIdKeys = ['productId', 'id', 'orderId', 'categoryId', 'reviewId'];

      commonIdKeys.forEach(key => {
        if (req.body[key]) {
          req.body[key] = mapToObjectId(req.body[key].toString());
        }
      });

      if (Array.isArray(req.body.items)) {
        req.body.items.forEach((item: any) => {
          if (item?.product) {
            item.product = mapToObjectId(item.product.toString());
          }
        });
      }
    }

    next();
  });

  // ─── NoSQL Injection Sanitizer ──────────────────────────────────────────────
  // Rejects (HTTP 400) MongoDB operator keys ($, ., __proto__, constructor, prototype)
  // across req.body, req.query and req.params.
  const UNSAFE_KEY_PATTERN = /[.$]/;
  const UNSAFE_KEY_NAMES = new Set(['__proto__', 'constructor', 'prototype']);

  const hasUnsafeKeys = (obj: unknown): boolean => {
    if (obj === null || typeof obj !== 'object') return false;
    if (Array.isArray(obj)) return obj.some(hasUnsafeKeys);
    const record = obj as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      if (UNSAFE_KEY_NAMES.has(key) || UNSAFE_KEY_PATTERN.test(key)) return true;
      if (hasUnsafeKeys(record[key])) return true;
    }
    return false;
  };

  app.use((req, _res, next) => {
    if (hasUnsafeKeys(req.body) || hasUnsafeKeys(req.query) || hasUnsafeKeys(req.params)) {
      _res.status(400).json({ success: false, statusCode: 400, message: 'Invalid request field', timestamp: new Date().toISOString() });
      return;
    }
    next();
  });

  // ─── Admin Activity Page Tracker ────────────────────────────────────────────
  // Captures the admin panel page (x-admin-page) and menu (x-admin-module)
  app.use((req, _res, next) => {
    const headers = req.headers;
    (req as any).adminPage = headers['x-admin-page'] || null;
    (req as any).adminModule = headers['x-admin-module'] || null;
    next();
  });

  // ─── Routes (mounted on both /api and /api/v1) ──────────────────────────────
  const mountRoute = (routePath: string, router: express.Router | express.RequestHandler) => {
    app.use(`/api/v1${routePath}`, router);
    app.use(`/api${routePath}`, router);
  };

  mountRoute('/auth', authRouter);
  mountRoute('/products', productRouter);
  mountRoute('/categories', categoryRouter);
  mountRoute('/component-content', componentContentRouter);
  mountRoute('/navigation', navigationRouter);
  mountRoute('/footer', footerRouter);
  mountRoute('/uploads', uploadRouter);
  mountRoute('/wishlist', wishlistRouter);
  mountRoute('/reviews', reviewRouter);
  mountRoute('/orders', orderRouter);
  mountRoute('/payments', paymentRouter);
  mountRoute('/blogs', blogRouter);
  mountRoute('/newsletter', newsletterRouter);
  mountRoute('/cart', cartRouter);
  mountRoute('/profile', profileRouter);
  mountRoute('/media', mediaRouter);
  mountRoute('/gallery', mediaRouter);
  mountRoute('/admin', adminRouter);
  mountRoute('/projects', projectRouter);
  mountRoute('/careers', careerRouter);
  mountRoute('/enquiry', enquiryRouter);
  mountRoute('/seo', seoRoutes);
  mountRoute('/seo-audit', seoAuditRouter);
  mountRoute('/pages', pageRouter);
  mountRoute('/social-clicks', socialRouter);
  mountRoute('/applications', applicationRouter);
  mountRoute('/activity-logs', activityLogRouter);
  mountRoute('/leads', leadRouter);
  mountRoute('/solutions', solutionRouter);
  mountRoute('/invoices', invoiceRouter);
  mountRoute('/dashboard', dashboardRouter);
  mountRoute('/enquiries', enquiryListRouter);
  mountRoute('/contact-enquiry', enquiryListRouter);
  mountRoute('/verify', verifyRouter);
  mountRoute('/verify-image', verifyImageRouter);
  mountRoute('/otp', otpRouter);
  mountRoute('/api-limits', apiLimitsRouter);
  mountRoute('/analytics', analyticsRouter);
  mountRoute('/dropdowns', dropdownsRouter);
  mountRoute('/settings', settingsRouter);
  mountRoute('/faqs', faqRouter);
  mountRoute('/system-services', systemServicesRouter);
  mountRoute('/notifications', notificationRouter);
  mountRoute('/users', usersRouter);
  mountRoute('/feedback', feedbackRouter);
  mountRoute('/cases', casesRouter);
  mountRoute('/roles', rolesRouter);
  mountRoute('/redirects', redirectRouter);
  mountRoute('/gbp', gbpRouter);
  mountRoute('/website', websiteMediaRouter);
  mountRoute('/locations', locationsRouter);
  mountRoute('/crm-countries', crmCountriesRouter);
  mountRoute('/crm-states', crmStatesRouter);
  mountRoute('/events', eventsRouter);
  mountRoute('/stalls', stallsRouter);
  mountRoute('/stall-rates', stallRatesRouter);
  mountRoute('/infrastructure', lazyInfraRouter(() => import('./modules/infrastructure/infra.routes')));
  mountRoute('/credit-notes', crmCreditNotesRouter);
  mountRoute('/estimates', crmEstimatesRouter);
  mountRoute('/crm', crmRouter);
  mountRoute('/ai-usage', aiUsageRouter);
  mountRoute('/project-planner', projectPlannerRouter);

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // ─── 404 + Global Error Handler ─────────────────────────────────────────────
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
