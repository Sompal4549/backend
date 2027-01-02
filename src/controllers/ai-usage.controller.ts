import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler';
import { successResponse, errorResponse } from '../utils/api-response';
import {
  getUsageOverview,
  getDailyUsage,
  getProviderUsage,
  getServiceUsage,
  getRecentLogs,
  getCostsAndBudgets,
  getAlerts,
  seedDefaultPricing,
  createAlert,
  recordAiUsage,
  AiService,
  AiProvider,
  AiRequestStatus,
} from '../services/ai-usage.service';
import { AiUsageLogModel } from '../models/ai-usage-log.model';

type Provider = AiProvider | 'all';
type Service = AiService | 'all';
type Status = AiRequestStatus | 'all';

const parseDate = (v?: string): Date | null => {
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

export const getAiUsageOverview = asyncHandler(async (req: Request, res: Response) => {
  const from = parseDate(req.query.from as string);
  const to = parseDate(req.query.to as string);
  if (!from || !to) {
    errorResponse(res, 'from and to dates are required', 400);
    return;
  }

  const data = await getUsageOverview({
    provider: (req.query.provider as Provider) || 'all',
    service: (req.query.service as Service) || 'all',
    status: (req.query.status as Status) || 'all',
    from,
    to,
  });

  successResponse(res, data, 'AI usage overview');
});

export const getAiUsageDaily = asyncHandler(async (req: Request, res: Response) => {
  const from = parseDate(req.query.from as string);
  const to = parseDate(req.query.to as string);
  if (!from || !to) {
    errorResponse(res, 'from and to dates are required', 400);
    return;
  }

  const data = await getDailyUsage({
    provider: (req.query.provider as Provider) || 'all',
    service: (req.query.service as Service) || 'all',
    status: (req.query.status as Status) || 'all',
    from,
    to,
  });

  successResponse(res, data, 'Daily AI usage');
});

export const getAiUsageProviders = asyncHandler(async (req: Request, res: Response) => {
  const from = parseDate(req.query.from as string);
  const to = parseDate(req.query.to as string);
  if (!from || !to) {
    errorResponse(res, 'from and to dates are required', 400);
    return;
  }

  const data = await getProviderUsage({
    provider: (req.query.provider as Provider) || 'all',
    service: (req.query.service as Service) || 'all',
    status: (req.query.status as Status) || 'all',
    from,
    to,
  });

  successResponse(res, data, 'Provider-wise AI usage');
});

export const getAiUsageServices = asyncHandler(async (req: Request, res: Response) => {
  const from = parseDate(req.query.from as string);
  const to = parseDate(req.query.to as string);
  if (!from || !to) {
    errorResponse(res, 'from and to dates are required', 400);
    return;
  }

  const data = await getServiceUsage({
    provider: (req.query.provider as Provider) || 'all',
    service: (req.query.service as Service) || 'all',
    status: (req.query.status as Status) || 'all',
    from,
    to,
  });

  successResponse(res, data, 'AI service-wise usage');
});

export const getAiUsageLogs = asyncHandler(async (req: Request, res: Response) => {
  const from = parseDate(req.query.from as string);
  const to = parseDate(req.query.to as string);
  if (!from || !to) {
    errorResponse(res, 'from and to dates are required', 400);
    return;
  }

  const data = await getRecentLogs({
    provider: (req.query.provider as Provider) || 'all',
    service: (req.query.service as Service) || 'all',
    status: (req.query.status as Status) || 'all',
    from,
    to,
    search: (req.query.search as string) || undefined,
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
  });

  successResponse(res, data, 'Recent AI request logs');
});

export const getAiUsageCosts = asyncHandler(async (req: Request, res: Response) => {
  const from = parseDate(req.query.from as string);
  const to = parseDate(req.query.to as string);
  if (!from || !to) {
    errorResponse(res, 'from and to dates are required', 400);
    return;
  }

  const data = await getCostsAndBudgets({
    provider: (req.query.provider as Provider) || 'all',
    service: (req.query.service as Service) || 'all',
    status: (req.query.status as Status) || 'all',
    from,
    to,
  });

  successResponse(res, data, 'AI cost & budget monitoring');
});

export const getAiUsageAlerts = asyncHandler(async (_req: Request, res: Response) => {
  const data = await getAlerts();
  successResponse(res, data, 'AI alerts');
});

export const postAiUsageSeedPricing = asyncHandler(async (_req: Request, res: Response) => {
  await seedDefaultPricing();
  successResponse(res, { seeded: true }, 'Default model pricing seeded');
});

export const postAiUsageTestAlert = asyncHandler(async (req: Request, res: Response) => {
  const { provider, service, type, severity, message, metadata } = req.body || {};
  if (!type || !severity || !message) {
    errorResponse(res, 'type, severity and message are required', 400);
    return;
  }
  await createAlert({ provider, service, type, severity, message, metadata });
  successResponse(res, { created: true }, 'Test alert created');
});

export const postAiUsageRecord = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body || {};
  const required = ['requestId', 'provider', 'model', 'service', 'status'];
  for (const field of required) {
    if (body[field] === undefined || body[field] === null) {
      errorResponse(res, `Missing required field: ${field}`, 400);
      return;
    }
  }

  recordAiUsage({
    requestId: body.requestId,
    provider: body.provider,
    model: body.model,
    service: body.service,
    feature: body.feature,
    inputTokens: body.inputTokens,
    outputTokens: body.outputTokens,
    totalTokens: body.totalTokens,
    usageUnits: body.usageUnits,
    usageUnitType: body.usageUnitType,
    latencyMs: body.latencyMs,
    status: body.status,
    errorCategory: body.errorCategory,
    retryCount: body.retryCount,
    fallbackProvider: body.fallbackProvider,
    ip: req.ip,
    sessionId: body.sessionId,
  });

  successResponse(res, { recorded: true }, 'Usage recorded');
});

export const getAiUsageHealth = asyncHandler(async (_req: Request, res: Response) => {
  const totalLogs = await AiUsageLogModel.estimatedDocumentCount();
  const last24h = await AiUsageLogModel.countDocuments({
    timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
  });
  successResponse(
    res,
    { totalLogs, requestsLast24h: last24h, telemetryActive: true },
    'AI usage telemetry health',
  );
});
