import { ProjectPlannerDraft, IProjectPlannerDraft } from '../models/project-planner-draft.model';
import {
  ProjectPlannerRequest,
  IProjectPlannerRequest,
  PlannerRequestIntent,
  PlannerRequestState,
} from '../models/project-planner-request.model';
import {
  ProjectPlannerConfig,
  IProjectPlannerConfig,
  IEquipmentMapping,
} from '../models/project-planner-config.model';

export const DEFAULT_EQUIPMENT_MAPPINGS: IEquipmentMapping[] = [
  {
    groupId: 'droni',
    label: 'Teakwood Panchkarma Droni',
    unit: 'Nos',
    defaultVariant: 'Natural teak',
    productId: null,
    catalogueStatus: 'REVIEW_REQUIRED',
  },
  {
    groupId: 'shiro',
    label: 'Shirodhara Stand & Brass Dhara Pot',
    unit: 'Set',
    defaultVariant: 'Teak + brass',
    productId: null,
    catalogueStatus: 'REVIEW_REQUIRED',
  },
  {
    groupId: 'steam',
    label: 'Traditional Wooden Swedana Chamber',
    unit: 'Unit',
    defaultVariant: 'Wooden',
    productId: null,
    catalogueStatus: 'REVIEW_REQUIRED',
  },
  {
    groupId: 'furniture',
    label: 'Consultation Desk & Reception Counter',
    unit: 'Pkg',
    defaultVariant: 'Standard package',
    productId: null,
    catalogueStatus: 'REVIEW_REQUIRED',
  },
];

export const getOrCreateConfig = async (): Promise<IProjectPlannerConfig> => {
  const existing = await ProjectPlannerConfig.findOne({ key: 'default' });
  if (existing) return existing;
  return ProjectPlannerConfig.create({
    key: 'default',
    policyVersion: '2027-01-v1',
    abhyangaMinSqft: 120,
    draftRetentionDays: 90,
    equipmentMappings: DEFAULT_EQUIPMENT_MAPPINGS,
  });
};

export const updateConfig = async (
  patch: Partial<{
    policyVersion: string;
    abhyangaMinSqft: number;
    draftRetentionDays: number;
    equipmentMappings: IEquipmentMapping[];
    updatedBy: string | null;
  }>
): Promise<IProjectPlannerConfig> => {
  const current = await getOrCreateConfig();
  if (typeof patch.policyVersion === 'string') current.policyVersion = patch.policyVersion.trim();
  if (typeof patch.abhyangaMinSqft === 'number') current.abhyangaMinSqft = patch.abhyangaMinSqft;
  if (typeof patch.draftRetentionDays === 'number') {
    current.draftRetentionDays = patch.draftRetentionDays;
  }
  if (Array.isArray(patch.equipmentMappings)) {
    current.equipmentMappings = patch.equipmentMappings;
  }
  if (patch.updatedBy !== undefined) current.updatedBy = patch.updatedBy;
  return current.save();
};

export const findDraftById = (draftId: string) =>
  ProjectPlannerDraft.findOne({ draftId });

export const createDraft = (data: Partial<IProjectPlannerDraft>) =>
  ProjectPlannerDraft.create(data);

export const deleteDraftById = (draftId: string) =>
  ProjectPlannerDraft.deleteOne({ draftId });

export const findRequestByIdempotencyKey = (idempotencyKey: string) =>
  ProjectPlannerRequest.findOne({ idempotencyKey });

export const findRequestById = (requestId: string) =>
  ProjectPlannerRequest.findOne({ requestId });

export const createRequest = (data: Partial<IProjectPlannerRequest>) =>
  ProjectPlannerRequest.create(data);

export interface RequestListFilters {
  intent?: PlannerRequestIntent;
  state?: PlannerRequestState;
  search?: string;
  page?: number;
  limit?: number;
}

export const listRequests = async (filters: RequestListFilters) => {
  const query: Record<string, unknown> = {};
  if (filters.intent) query.intent = filters.intent;
  if (filters.state) query.state = filters.state;
  if (filters.search?.trim()) {
    const escaped = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [
      { requestId: regex },
      { 'contact.name': regex },
      { 'contact.email': regex },
      { 'contact.city': regex },
      { 'project.project': regex },
    ];
  }
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(filters.limit) || 20));
  const skip = (page - 1) * limit;

  const [items, total, countsAgg] = await Promise.all([
    ProjectPlannerRequest.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ProjectPlannerRequest.countDocuments(query),
    ProjectPlannerRequest.aggregate([
      { $group: { _id: '$state', count: { $sum: 1 } } },
    ]),
  ]);

  const byState: Record<string, number> = {
    REQUESTED: 0,
    ASSIGNED: 0,
    REVIEW: 0,
    QUOTED: 0,
    CLOSED: 0,
  };
  for (const row of countsAgg) {
    if (row?._id && row._id in byState) byState[row._id] = row.count;
  }

  return { items, total, page, limit, pages: Math.ceil(total / limit) || 1, byState };
};

export const listDrafts = async (page = 1, limit = 20) => {
  const p = Math.max(1, page);
  const l = Math.min(100, Math.max(1, limit));
  const [items, total] = await Promise.all([
    ProjectPlannerDraft.find().sort({ updatedAt: -1 }).skip((p - 1) * l).limit(l).lean(),
    ProjectPlannerDraft.countDocuments(),
  ]);
  return { items, total, page: p, limit: l, pages: Math.ceil(total / l) || 1 };
};
