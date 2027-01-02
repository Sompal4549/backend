import { Router } from 'express';
import {
  getAiUsageOverview,
  getAiUsageDaily,
  getAiUsageProviders,
  getAiUsageServices,
  getAiUsageLogs,
  getAiUsageCosts,
  getAiUsageAlerts,
  postAiUsageSeedPricing,
  postAiUsageTestAlert,
  postAiUsageRecord,
  getAiUsageHealth,
} from '../controllers/ai-usage.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';

export const aiUsageRouter = Router();

aiUsageRouter.use(authMiddleware, adminMiddleware);

aiUsageRouter.get('/overview', getAiUsageOverview);
aiUsageRouter.get('/daily', getAiUsageDaily);
aiUsageRouter.get('/providers', getAiUsageProviders);
aiUsageRouter.get('/services', getAiUsageServices);
aiUsageRouter.get('/logs', getAiUsageLogs);
aiUsageRouter.get('/costs', getAiUsageCosts);
aiUsageRouter.get('/alerts', getAiUsageAlerts);
aiUsageRouter.get('/health', getAiUsageHealth);

aiUsageRouter.post('/seed-pricing', postAiUsageSeedPricing);
aiUsageRouter.post('/test-alert', postAiUsageTestAlert);
aiUsageRouter.post('/record', postAiUsageRecord);
