import { Router } from 'express';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import * as ctrl from '../controllers/project-planner.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { MAX_UPLOAD_BYTES } from '../validators/project-planner.validator';

export const projectPlannerRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many submissions. Please try again later.' },
});

const draftLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many draft updates. Please slow down.' },
});

// ─── Public Endpoints ────────────────────────────────────────────────────────
projectPlannerRouter.get('/config', ctrl.getConfig);
projectPlannerRouter.post('/catalog/suggestions', ctrl.suggestCatalog);
projectPlannerRouter.post('/requests', submitLimiter, ctrl.submitRequest);

projectPlannerRouter.post('/drafts', draftLimiter, ctrl.createDraft);
projectPlannerRouter.get('/drafts/:draftId', ctrl.getDraft);
projectPlannerRouter.patch('/drafts/:draftId', ctrl.updateDraft);
projectPlannerRouter.delete('/drafts/:draftId', ctrl.deleteDraft);
projectPlannerRouter.get('/drafts/:draftId/boq.csv', ctrl.downloadDraftBoqCsv);
projectPlannerRouter.post(
  '/drafts/:draftId/attachments',
  upload.single('file'),
  ctrl.uploadAttachment
);
projectPlannerRouter.delete(
  '/drafts/:draftId/attachments/:attachmentId',
  ctrl.deleteAttachment
);

// ─── Admin Endpoints ─────────────────────────────────────────────────────────
projectPlannerRouter.get('/admin/requests', authMiddleware, adminMiddleware, ctrl.adminListRequests);
projectPlannerRouter.get(
  '/admin/requests/:requestId',
  authMiddleware,
  adminMiddleware,
  ctrl.adminGetRequest
);
projectPlannerRouter.get(
  '/admin/requests/:requestId/boq.csv',
  authMiddleware,
  adminMiddleware,
  ctrl.adminDownloadRequestBoqCsv
);
projectPlannerRouter.patch(
  '/admin/requests/:requestId/status',
  authMiddleware,
  adminMiddleware,
  ctrl.adminUpdateRequestStatus
);
projectPlannerRouter.post(
  '/admin/requests/:requestId/retry-notifications',
  authMiddleware,
  adminMiddleware,
  ctrl.adminRetryNotifications
);
projectPlannerRouter.get('/admin/drafts', authMiddleware, adminMiddleware, ctrl.adminListDrafts);
projectPlannerRouter.get('/admin/config', authMiddleware, adminMiddleware, ctrl.adminGetConfig);
projectPlannerRouter.put('/admin/config', authMiddleware, adminMiddleware, ctrl.adminUpdateConfig);
