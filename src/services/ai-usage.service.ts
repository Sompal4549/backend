import {
  AiUsageLogModel,
  IAiUsageLog,
  AiProvider,
  AiService,
  AiRequestStatus,
} from '../models/ai-usage-log.model';
import { AiModelPricingModel, IAiModelPricing } from '../models/ai-model-pricing.model';
import { AiBudgetModel, IAiBudget } from '../models/ai-budget.model';
import { AiAlertModel, AiAlertType, AiAlertSeverity, IAiAlert } from '../models/ai-alert.model';

export type { AiProvider, AiService, AiRequestStatus };

const DEFAULT_ENV = process.env.NODE_ENV || 'development';
const USD_TO_INR = Number(process.env.USD_TO_INR_RATE || '83');

interface RecordAiUsageInput {
  requestId: string;
  provider: AiProvider;
  model: string;
  service: AiService;
  feature?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  usageUnits?: number;
  usageUnitType?: 'chars' | 'seconds' | 'minutes' | 'requests';
  latencyMs?: number;
  status: AiRequestStatus;
  errorCategory?: string;
  retryCount?: number;
  fallbackProvider?: AiProvider;
  ip?: string;
  sessionId?: string;
}

const RECENT_REQUEST_TTL_MS = 5 * 60 * 1000;
const recentRequestIds = new Map<string, number>();

export const recordAiUsage = (input: RecordAiUsageInput): void => {
  const now = Date.now();
  const last = recentRequestIds.get(input.requestId);
  if (last !== undefined && now - last < RECENT_REQUEST_TTL_MS) {
    return;
  }
  recentRequestIds.set(input.requestId, now);

  (async () => {
    try {
      const estimatedCostUsd = await estimateCostUsd(
        input.provider,
        input.model,
        input.inputTokens,
        input.outputTokens,
        input.usageUnits,
        input.usageUnitType,
      );

      const doc: Partial<IAiUsageLog> & { timestamp: Date } = {
        requestId: input.requestId,
        timestamp: new Date(),
        provider: input.provider,
        modelName: input.model,
        service: input.service,
        feature: input.feature,
        inputTokens: input.inputTokens,
        outputTokens: input.outputTokens,
        totalTokens:
          input.totalTokens ??
          (input.inputTokens !== undefined && input.outputTokens !== undefined
            ? input.inputTokens + input.outputTokens
            : undefined),
        usageUnits: input.usageUnits,
        usageUnitType: input.usageUnitType,
        estimatedCostUsd,
        estimatedCostInr:
          estimatedCostUsd !== undefined ? Math.round(estimatedCostUsd * USD_TO_INR * 100) / 100 : undefined,
        latencyMs: input.latencyMs,
        status: input.status,
        errorCategory: input.errorCategory,
        retryCount: input.retryCount ?? 0,
        fallbackProvider: input.fallbackProvider,
        environment: DEFAULT_ENV,
        ip: input.ip,
        sessionId: input.sessionId,
      };

      await AiUsageLogModel.create(doc);
    } catch {
      // Telemetry must never break the caller.
    }
  })();
};

async function estimateCostUsd(
  provider: AiProvider,
  model: string,
  inputTokens?: number,
  outputTokens?: number,
  usageUnits?: number,
  usageUnitType?: 'chars' | 'seconds' | 'minutes' | 'requests',
): Promise<number | undefined> {
  try {
    const now = new Date();
    const pricing = await AiModelPricingModel.findOne({
      provider,
      model,
      isActive: true,
      effectiveFrom: { $lte: now },
      $or: [{ effectiveTo: { $exists: false } }, { effectiveTo: null }, { effectiveTo: { $gte: now } }],
    }).sort({ effectiveFrom: -1 }).lean<IAiModelPricing & { _id: any }>();

    if (!pricing) return undefined;

    let cost = 0;
    let hasPrice = false;

    if (usageUnitType && usageUnits !== undefined && pricing.pricePerUnit !== undefined) {
      cost += usageUnits * pricing.pricePerUnit;
      hasPrice = true;
    } else {
      if (inputTokens !== undefined && pricing.inputPricePer1M !== undefined) {
        cost += (inputTokens / 1_000_000) * pricing.inputPricePer1M;
        hasPrice = true;
      }
      if (outputTokens !== undefined && pricing.outputPricePer1M !== undefined) {
        cost += (outputTokens / 1_000_000) * pricing.outputPricePer1M;
        hasPrice = true;
      }
    }

    return hasPrice ? Math.round(cost * 1e6) / 1e6 : undefined;
  } catch {
    return undefined;
  }
}

interface UsageFilters {
  provider?: AiProvider | 'all';
  service?: AiService | 'all';
  status?: AiRequestStatus | 'all';
  from: Date;
  to: Date;
}

function buildMatch(filters: UsageFilters) {
  const match: any = {
    timestamp: { $gte: filters.from, $lte: filters.to },
  };
  if (filters.provider && filters.provider !== 'all') match.provider = filters.provider;
  if (filters.service && filters.service !== 'all') match.service = filters.service;
  if (filters.status && filters.status !== 'all') match.status = filters.status;
  return match;
}

interface OverviewResult {
  totalRequests: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  totalCostUsd: number;
  totalCostInr: number;
  successCount: number;
  failedCount: number;
  successRate: number;
  avgLatencyMs: number;
  byProvider: Record<string, { requests: number; costUsd: number; costInr: number }>;
  trackedSince: Date | null;
}

export const getUsageOverview = async (filters: UsageFilters): Promise<OverviewResult> => {
  const match = buildMatch(filters);

  const [
    agg,
    firstRecord,
  ] = await Promise.all([
    AiUsageLogModel.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalRequests: { $sum: 1 },
          totalInputTokens: { $sum: { $ifNull: ['$inputTokens', 0] } },
          totalOutputTokens: { $sum: { $ifNull: ['$outputTokens', 0] } },
          totalCostUsd: { $sum: { $ifNull: ['$estimatedCostUsd', 0] } },
          successCount: { $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] } },
          failedCount: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
          totalLatencyMs: { $sum: { $ifNull: ['$latencyMs', 0] } },
          latencyCount: { $sum: { $cond: [{ $gt: ['$latencyMs', null] }, 1, 0] } },
        },
      },
      {
        $project: {
          _id: 0,
          totalRequests: 1,
          totalInputTokens: 1,
          totalOutputTokens: 1,
          totalTokens: { $add: ['$totalInputTokens', '$totalOutputTokens'] },
          totalCostUsd: 1,
          totalCostInr: { $multiply: ['$totalCostUsd', USD_TO_INR] },
          successCount: 1,
          failedCount: 1,
          successRate: {
            $cond: [
              { $gt: ['$totalRequests', 0] },
              { $multiply: [{ $divide: ['$successCount', '$totalRequests'] }, 100] },
              0,
            ],
          },
          avgLatencyMs: {
            $cond: [{ $gt: ['$latencyCount', 0] }, { $divide: ['$totalLatencyMs', '$latencyCount'] }, 0],
          },
        },
      },
    ]),
    AiUsageLogModel.findOne({}, { timestamp: 1 }).sort({ timestamp: 1 }).lean(),
  ]);

  const summary = agg[0] || {
    totalRequests: 0,
    totalInputTokens: 0,
    totalOutputTokens: 0,
    totalTokens: 0,
    totalCostUsd: 0,
    totalCostInr: 0,
    successCount: 0,
    failedCount: 0,
    successRate: 0,
    avgLatencyMs: 0,
  };

  const byProvider = await AiUsageLogModel.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$provider',
        requests: { $sum: 1 },
        costUsd: { $sum: { $ifNull: ['$estimatedCostUsd', 0] } },
      },
    },
    {
      $project: {
        _id: 0,
        provider: '$_id',
        requests: 1,
        costUsd: 1,
        costInr: { $multiply: ['$costUsd', USD_TO_INR] },
      },
    },
  ]);

  const byProviderMap: Record<string, { requests: number; costUsd: number; costInr: number }> = {};
  for (const row of byProvider) {
    byProviderMap[row.provider] = {
      requests: row.requests,
      costUsd: Math.round(row.costUsd * 100) / 100,
      costInr: Math.round(row.costInr * 100) / 100,
    };
  }

  return {
    ...summary,
    totalCostUsd: Math.round(summary.totalCostUsd * 100) / 100,
    totalCostInr: Math.round(summary.totalCostInr * 100) / 100,
    avgLatencyMs: Math.round(summary.avgLatencyMs),
    byProvider: byProviderMap,
    trackedSince: firstRecord?.timestamp || null,
  };
}

interface DailyPoint {
  date: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  openaiRequests: number;
  geminiRequests: number;
  sarvamRequests: number;
}

export const getDailyUsage = async (filters: UsageFilters): Promise<DailyPoint[]> => {
  const match = buildMatch(filters);

  const rows = await AiUsageLogModel.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          provider: '$provider',
        },
        requests: { $sum: 1 },
        inputTokens: { $sum: { $ifNull: ['$inputTokens', 0] } },
        outputTokens: { $sum: { $ifNull: ['$outputTokens', 0] } },
        costUsd: { $sum: { $ifNull: ['$estimatedCostUsd', 0] } },
      },
    },
    {
      $group: {
        _id: '$_id.date',
        requests: { $sum: '$requests' },
        inputTokens: { $sum: '$inputTokens' },
        outputTokens: { $sum: '$outputTokens' },
        costUsd: { $sum: '$costUsd' },
        providers: { $push: { provider: '$_id.provider', requests: '$requests' } },
      },
    },
    {
      $project: {
        _id: 0,
        date: '$_id',
        requests: 1,
        inputTokens: 1,
        outputTokens: 1,
        costUsd: 1,
        openaiRequests: {
          $sum: {
            $map: {
              input: '$providers',
              as: 'p',
              in: { $cond: [{ $eq: ['$$p.provider', 'openai'] }, '$$p.requests', 0] },
            },
          },
        },
        geminiRequests: {
          $sum: {
            $map: {
              input: '$providers',
              as: 'p',
              in: { $cond: [{ $eq: ['$$p.provider', 'gemini'] }, '$$p.requests', 0] },
            },
          },
        },
        sarvamRequests: {
          $sum: {
            $map: {
              input: '$providers',
              as: 'p',
              in: { $cond: [{ $eq: ['$$p.provider', 'sarvam'] }, '$$p.requests', 0] },
            },
          },
        },
      },
    },
    { $sort: { date: 1 } },
  ]);

  return rows.map((row) => ({
    date: row.date,
    requests: row.requests,
    inputTokens: row.inputTokens,
    outputTokens: row.outputTokens,
    costUsd: Math.round(row.costUsd * 100) / 100,
    openaiRequests: row.openaiRequests,
    geminiRequests: row.geminiRequests,
    sarvamRequests: row.sarvamRequests,
  }));
}

interface ProviderSummary {
  provider: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  costUsd: number;
  costInr: number;
  successCount: number;
  failedCount: number;
  successRate: number;
  avgLatencyMs: number;
  models: string[];
  errorRate: number;
}

export const getProviderUsage = async (filters: UsageFilters): Promise<ProviderSummary[]> => {
  const match = buildMatch(filters);

  const rows = await AiUsageLogModel.aggregate([
    { $match: match },
    {
      $group: {
        _id: { provider: '$provider', modelName: '$modelName' },
        requests: { $sum: 1 },
        inputTokens: { $sum: { $ifNull: ['$inputTokens', 0] } },
        outputTokens: { $sum: { $ifNull: ['$outputTokens', 0] } },
        costUsd: { $sum: { $ifNull: ['$estimatedCostUsd', 0] } },
        successCount: { $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] } },
        failedCount: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
        totalLatencyMs: { $sum: { $ifNull: ['$latencyMs', 0] } },
        latencyCount: { $sum: { $cond: [{ $gt: ['$latencyMs', null] }, 1, 0] } },
      },
    },
    {
      $group: {
        _id: '$_id.provider',
        requests: { $sum: '$requests' },
        inputTokens: { $sum: '$inputTokens' },
        outputTokens: { $sum: '$outputTokens' },
        costUsd: { $sum: '$costUsd' },
        successCount: { $sum: '$successCount' },
        failedCount: { $sum: '$failedCount' },
        totalLatencyMs: { $sum: '$totalLatencyMs' },
        latencyCount: { $sum: '$latencyCount' },
        models: { $addToSet: '$_id.modelName' },
      },
    },
    {
      $project: {
        _id: 0,
        provider: '$_id',
        requests: 1,
        inputTokens: 1,
        outputTokens: 1,
        totalTokens: { $add: ['$inputTokens', '$outputTokens'] },
        costUsd: 1,
        costInr: { $multiply: ['$costUsd', USD_TO_INR] },
        successCount: 1,
        failedCount: 1,
        successRate: {
          $cond: [
            { $gt: ['$requests', 0] },
            { $multiply: [{ $divide: ['$successCount', '$requests'] }, 100] },
            0,
          ],
        },
        avgLatencyMs: {
          $cond: [{ $gt: ['$latencyCount', 0] }, { $divide: ['$totalLatencyMs', '$latencyCount'] }, 0],
        },
        models: 1,
        errorRate: {
          $cond: [
            { $gt: ['$requests', 0] },
            { $multiply: [{ $divide: ['$failedCount', '$requests'] }, 100] },
            0,
          ],
        },
      },
    },
    { $sort: { requests: -1 } },
  ]);

  return rows.map((row) => ({
    provider: row.provider,
    requests: row.requests,
    inputTokens: row.inputTokens,
    outputTokens: row.outputTokens,
    totalTokens: row.totalTokens,
    costUsd: Math.round(row.costUsd * 100) / 100,
    costInr: Math.round(row.costInr * 100) / 100,
    successCount: row.successCount,
    failedCount: row.failedCount,
    successRate: Math.round(row.successRate * 10) / 10,
    avgLatencyMs: Math.round(row.avgLatencyMs),
    models: row.models,
    errorRate: Math.round(row.errorRate * 10) / 10,
  }));
}

interface ServiceRow {
  service: string;
  feature?: string;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  usageUnits: number;
  usageUnitType?: string;
  costUsd: number;
  costInr: number;
  successCount: number;
  failedCount: number;
  successRate: number;
  avgLatencyMs: number;
}

export const getServiceUsage = async (filters: UsageFilters): Promise<ServiceRow[]> => {
  const match = buildMatch(filters);

  const rows = await AiUsageLogModel.aggregate([
    { $match: match },
    {
      $group: {
        _id: { service: '$service', feature: '$feature', provider: '$provider', modelName: '$modelName' },
        requests: { $sum: 1 },
        inputTokens: { $sum: { $ifNull: ['$inputTokens', 0] } },
        outputTokens: { $sum: { $ifNull: ['$outputTokens', 0] } },
        costUsd: { $sum: { $ifNull: ['$estimatedCostUsd', 0] } },
        usageUnits: { $sum: { $ifNull: ['$usageUnits', 0] } },
        successCount: { $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] } },
        failedCount: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
        totalLatencyMs: { $sum: { $ifNull: ['$latencyMs', 0] } },
        latencyCount: { $sum: { $cond: [{ $gt: ['$latencyMs', null] }, 1, 0] } },
      },
    },
    {
      $project: {
        _id: 0,
        service: '$_id.service',
        feature: '$_id.feature',
        provider: '$_id.provider',
        model: '$_id.modelName',
        requests: 1,
        inputTokens: 1,
        outputTokens: 1,
        totalTokens: { $add: ['$inputTokens', '$outputTokens'] },
        usageUnits: 1,
        usageUnitType: 1,
        costUsd: 1,
        costInr: { $multiply: ['$costUsd', USD_TO_INR] },
        successCount: 1,
        failedCount: 1,
        successRate: {
          $cond: [
            { $gt: ['$requests', 0] },
            { $multiply: [{ $divide: ['$successCount', '$requests'] }, 100] },
            0,
          ],
        },
        avgLatencyMs: {
          $cond: [{ $gt: ['$latencyCount', 0] }, { $divide: ['$totalLatencyMs', '$latencyCount'] }, 0],
        },
      },
    },
    { $sort: { requests: -1 } },
  ]);

  return rows.map((row) => ({
    service: row.service,
    feature: row.feature,
    provider: row.provider,
    model: row.model,
    requests: row.requests,
    inputTokens: row.inputTokens,
    outputTokens: row.outputTokens,
    totalTokens: row.totalTokens,
    usageUnits: row.usageUnits,
    usageUnitType: row.usageUnitType,
    costUsd: Math.round(row.costUsd * 100) / 100,
    costInr: Math.round(row.costInr * 100) / 100,
    successCount: row.successCount,
    failedCount: row.failedCount,
    successRate: Math.round(row.successRate * 10) / 10,
    avgLatencyMs: Math.round(row.avgLatencyMs),
  }));
}

interface RecentLogRow {
  requestId: string;
  timestamp: string;
  service: string;
  feature?: string;
  provider: string;
  model: string;
  inputTokens?: number;
  outputTokens?: number;
  usageUnits?: number;
  usageUnitType?: string;
  latencyMs?: number;
  status: AiRequestStatus;
  errorCategory?: string;
  fallbackProvider?: string;
}

export const getRecentLogs = async (
  filters: UsageFilters & { search?: string; page?: number; limit?: number },
): Promise<{ rows: RecentLogRow[]; total: number; page: number; pages: number }> => {
  const page = Math.max(1, filters.page || 1);
  const limit = Math.min(100, Math.max(1, filters.limit || 25));
  const skip = (page - 1) * limit;

  const match = buildMatch(filters);
  if (filters.search) {
    match.$or = [
      { requestId: { $regex: filters.search, $options: 'i' } },
      { service: { $regex: filters.search, $options: 'i' } },
      { provider: { $regex: filters.search, $options: 'i' } },
      { model: { $regex: filters.search, $options: 'i' } },
    ];
  }

  const [rows, total] = await Promise.all([
    AiUsageLogModel.aggregate([
      { $match: match },
      { $sort: { timestamp: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          _id: 0,
          requestId: 1,
          timestamp: { $dateToString: { format: '%Y-%m-%dT%H:%M:%S.%LZ', date: '$timestamp' } },
          service: 1,
          feature: 1,
          provider: 1,
          model: 1,
          inputTokens: 1,
          outputTokens: 1,
          usageUnits: 1,
          usageUnitType: 1,
          latencyMs: 1,
          status: 1,
          errorCategory: 1,
          fallbackProvider: 1,
        },
      },
    ]),
    AiUsageLogModel.countDocuments(match),
  ]);

  return {
    rows: rows as unknown as RecentLogRow[],
    total,
    page,
    pages: Math.ceil(total / limit),
  };
}

interface CostPoint {
  date: string;
  costUsd: number;
  costInr: number;
}

export const getCostsAndBudgets = async (filters: UsageFilters): Promise<{
  daily: CostPoint[];
  monthlyTotalUsd: number;
  monthlyTotalInr: number;
  byProvider: { provider: string; costUsd: number; costInr: number; share: number }[];
  byModel: { model: string; provider: string; costUsd: number; costInr: number }[];
  budgets: IAiBudget[];
  dailyBudgetUsd: number;
  monthlyBudgetUsd: number;
  dailyUtilization: number;
  monthlyUtilization: number;
}> => {
  const match = buildMatch(filters);

  const [daily, providerSplit, modelSplit, budgets] = await Promise.all([
    AiUsageLogModel.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          costUsd: { $sum: { $ifNull: ['$estimatedCostUsd', 0] } },
        },
      },
      {
        $project: {
          _id: 0,
          date: '$_id',
          costUsd: 1,
          costInr: { $multiply: ['$costUsd', USD_TO_INR] },
        },
      },
      { $sort: { date: 1 } },
    ]),
    AiUsageLogModel.aggregate([
      { $match: match },
      { $group: { _id: '$provider', costUsd: { $sum: { $ifNull: ['$estimatedCostUsd', 0] } } } },
      {
        $project: {
          _id: 0,
          provider: '$_id',
          costUsd: 1,
          costInr: { $multiply: ['$costUsd', USD_TO_INR] },
        },
      },
      { $sort: { costUsd: -1 } },
    ]),
    AiUsageLogModel.aggregate([
      { $match: match },
      { $group: { _id: { modelName: '$modelName', provider: '$provider' }, costUsd: { $sum: { $ifNull: ['$estimatedCostUsd', 0] } } } },
      {
        $project: {
          _id: 0,
          model: '$_id.modelName',
          provider: '$_id.provider',
          costUsd: 1,
          costInr: { $multiply: ['$costUsd', USD_TO_INR] },
        },
      },
      { $sort: { costUsd: -1 } },
      { $limit: 20 },
    ]),
    AiBudgetModel.find({ isActive: true }).lean<IAiBudget[]>(),
  ]);

  const monthlyTotalUsd = daily.reduce((sum, d) => sum + d.costUsd, 0);
  const monthlyTotalInr = Math.round(monthlyTotalUsd * USD_TO_INR * 100) / 100;
  const totalProviderCost = providerSplit.reduce((sum, p) => sum + p.costUsd, 0);

  const byProvider = providerSplit.map((p) => ({
    provider: p.provider,
    costUsd: Math.round(p.costUsd * 100) / 100,
    costInr: Math.round(p.costInr * 100) / 100,
    share: totalProviderCost > 0 ? Math.round((p.costUsd / totalProviderCost) * 100) : 0,
  }));

  const dailyBudget = budgets.reduce((sum, b) => sum + b.dailyLimitUsd, 0);
  const monthlyBudget = budgets.reduce((sum, b) => sum + b.monthlyLimitUsd, 0);

  const dailyCostToday = daily.length ? daily[daily.length - 1].costUsd : 0;

  return {
    daily: daily.map((d) => ({
      date: d.date,
      costUsd: Math.round(d.costUsd * 100) / 100,
      costInr: Math.round(d.costInr * 100) / 100,
    })),
    monthlyTotalUsd: Math.round(monthlyTotalUsd * 100) / 100,
    monthlyTotalInr,
    byProvider,
    byModel: modelSplit.map((m) => ({
      model: m.model,
      provider: m.provider,
      costUsd: Math.round(m.costUsd * 100) / 100,
      costInr: Math.round(m.costInr * 100) / 100,
    })),
    budgets,
    dailyBudgetUsd: dailyBudget,
    monthlyBudgetUsd: monthlyBudget,
    dailyUtilization: dailyBudget > 0 ? Math.round((dailyCostToday / dailyBudget) * 100) : 0,
    monthlyUtilization: monthlyBudget > 0 ? Math.round((monthlyTotalUsd / monthlyBudget) * 100) : 0,
  };
}

interface AlertRow {
  _id: string;
  provider?: string;
  service?: string;
  type: AiAlertType;
  severity: AiAlertSeverity;
  message: string;
  resolved: boolean;
  createdAt: string;
}

export const getAlerts = async (): Promise<AlertRow[]> => {
  const rows = await AiAlertModel.find({ resolved: false })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean<IAiAlert[]>();

  return rows.map((a) => ({
    _id: a._id.toString(),
    provider: a.provider,
    service: a.service,
    type: a.type,
    severity: a.severity,
    message: a.message,
    resolved: a.resolved,
    createdAt: a.createdAt.toISOString(),
  }));
}

export const seedDefaultPricing = async (): Promise<void> => {
  const now = new Date();
  const defaults: Partial<IAiModelPricing>[] = [
    { provider: 'openai', modelName: 'gpt-4o-mini', unit: 'tokens', inputPricePer1M: 0.15, outputPricePer1M: 0.60, currency: 'USD', effectiveFrom: now, isActive: true, source: 'estimated' },
    { provider: 'openai', modelName: 'gpt-4o-mini-tts', unit: 'chars', pricePerUnit: 0.000015, currency: 'USD', effectiveFrom: now, isActive: true, source: 'estimated' },
    { provider: 'openai', modelName: 'tts-1', unit: 'chars', pricePerUnit: 0.000015, currency: 'USD', effectiveFrom: now, isActive: true, source: 'estimated' },
    { provider: 'openai', modelName: 'text-embedding-3-small', unit: 'tokens', inputPricePer1M: 0.02, outputPricePer1M: 0, currency: 'USD', effectiveFrom: now, isActive: true, source: 'estimated' },
    { provider: 'openai', modelName: 'gpt-realtime-2.1-mini', unit: 'tokens', inputPricePer1M: 0.15, outputPricePer1M: 0.60, currency: 'USD', effectiveFrom: now, isActive: true, source: 'estimated' },
    { provider: 'gemini', modelName: 'gemini-1.5-flash', unit: 'tokens', inputPricePer1M: 0.075, outputPricePer1M: 0.30, currency: 'USD', effectiveFrom: now, isActive: true, source: 'estimated' },
    { provider: 'gemini', modelName: 'gemini-3.5-flash', unit: 'tokens', inputPricePer1M: 0.075, outputPricePer1M: 0.30, currency: 'USD', effectiveFrom: now, isActive: true, source: 'estimated' },
    { provider: 'gemini', modelName: 'gemini-2.5-flash', unit: 'tokens', inputPricePer1M: 0.075, outputPricePer1M: 0.30, currency: 'USD', effectiveFrom: now, isActive: true, source: 'estimated' },
    { provider: 'sarvam', modelName: 'bulbul:v3', unit: 'chars', pricePerUnit: 0.000024, currency: 'USD', effectiveFrom: now, isActive: true, source: 'estimated' },
    { provider: 'sarvam', modelName: 'bulbul:v4-flash', unit: 'chars', pricePerUnit: 0.000024, currency: 'USD', effectiveFrom: now, isActive: true, source: 'estimated' },
  ];

  for (const d of defaults) {
    await AiModelPricingModel.updateOne(
      { provider: d.provider, model: d.model, unit: d.unit },
      { $setOnInsert: d },
      { upsert: true },
    );
  }
}

export const createAlert = async (input: {
  provider?: string;
  service?: string;
  type: AiAlertType;
  severity: AiAlertSeverity;
  message: string;
  metadata?: Record<string, unknown>;
}): Promise<void> => {
  try {
    await AiAlertModel.create({
      provider: input.provider,
      service: input.service,
      type: input.type,
      severity: input.severity,
      message: input.message,
      metadata: input.metadata,
    });
  } catch {
    // ignore
  }
};
