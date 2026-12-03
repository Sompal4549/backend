import mongoose, { Document, Schema } from 'mongoose';

export interface ICrmProject extends Document {
  id: string;
  name: string;
  status: string;
  client: string;
  opportunity?: string;
  contractValue: number;
  billed: number;
  received?: number;
  expenses?: number;
  margin?: string;
  manager: string;
  assignedBy?: string;
  sponsor?: string;
  priority?: string;
  site: string;
  address?: string;
  progress: number;
  nextMilestone?: string;
  nextMilestoneLabel?: string;
  riskReason?: string;
  type: string;
  stageLabel?: string;
  stageTone?: string;
  scope?: string | string[];
  start?: string;
  plannedEnd?: string;
  milestones: Record<string, any>[];
  risks: Record<string, any>[];
  team: Record<string, any>[];
  suppliers: Record<string, any>[];
  attachments: Record<string, any>[];
  tasks: Record<string, any>[];
  production?: Record<string, any>;
  siteVisits: Record<string, any>[];
  documents: Record<string, any>[];
  costs: Record<string, any>[];
  handover?: Record<string, any>;
  isDeleted?: boolean;
}

const crmProjectSchema = new Schema<ICrmProject>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    status: { type: String, default: 'On track' },
    client: { type: String, required: true, trim: true },
    opportunity: { type: String },
    contractValue: { type: Number, default: 0 },
    billed: { type: Number, default: 0 },
    received: { type: Number, default: 0 },
    expenses: { type: Number, default: 0 },
    margin: { type: String, default: '0%' },
    manager: { type: String, default: '' },
    assignedBy: { type: String },
    sponsor: { type: String },
    priority: { type: String, default: 'Medium' },
    site: { type: String, default: '' },
    address: { type: String, default: '' },
    progress: { type: Number, default: 0 },
    nextMilestone: { type: String },
    nextMilestoneLabel: { type: String },
    riskReason: { type: String },
    type: { type: String, default: 'Turnkey' },
    stageLabel: { type: String, default: 'Execution' },
    stageTone: { type: String, default: 'info' },
    scope: { type: Schema.Types.Mixed },
    start: { type: String },
    plannedEnd: { type: String },
    milestones: { type: [Schema.Types.Mixed], default: [] } as any,
    risks: { type: [Schema.Types.Mixed], default: [] } as any,
    team: { type: [Schema.Types.Mixed], default: [] } as any,
    suppliers: { type: [Schema.Types.Mixed], default: [] } as any,
    attachments: { type: [Schema.Types.Mixed], default: [] } as any,
    tasks: { type: [Schema.Types.Mixed], default: [] } as any,
    production: { type: Schema.Types.Mixed },
    siteVisits: { type: [Schema.Types.Mixed], default: [] } as any,
    documents: { type: [Schema.Types.Mixed], default: [] } as any,
    costs: { type: [Schema.Types.Mixed], default: [] } as any,
    handover: { type: Schema.Types.Mixed },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const CrmProjectModel =
  mongoose.models.CrmProject ||
  mongoose.model<ICrmProject>('CrmProject', crmProjectSchema, 'crm_projects');

export interface ICrmSiteVisit extends Document {
  id: string;
  projectId: string;
  projectLabel?: string;
  client: string;
  location: string;
  site?: string;
  visitDate: string;
  time?: string;
  engineer: string;
  contact?: string;
  purpose?: string;
  checklist?: Record<string, any>[];
  observations?: string;
  followUpTask?: string;
  followUpOwner?: string;
  followUpDue?: string;
  nextVisit?: string;
  attachments?: Record<string, any>[];
  acknowledged?: boolean;
  status: string;
  isDeleted?: boolean;
}

const crmSiteVisitSchema = new Schema<ICrmSiteVisit>(
  {
    id: { type: String, required: true, unique: true, index: true },
    projectId: { type: String, required: true, index: true },
    projectLabel: { type: String },
    client: { type: String, default: '' },
    location: { type: String, default: '' },
    site: { type: String },
    visitDate: { type: String, required: true },
    time: { type: String },
    engineer: { type: String, required: true },
    contact: { type: String },
    purpose: { type: String },
    checklist: { type: [Schema.Types.Mixed], default: [] } as any,
    observations: { type: String },
    followUpTask: { type: String },
    followUpOwner: { type: String },
    followUpDue: { type: String },
    nextVisit: { type: String },
    attachments: { type: [Schema.Types.Mixed], default: [] } as any,
    acknowledged: { type: Boolean, default: false },
    status: { type: String, default: 'Scheduled' },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CrmSiteVisitModel =
  mongoose.models.CrmSiteVisit ||
  mongoose.model<ICrmSiteVisit>('CrmSiteVisit', crmSiteVisitSchema, 'crm_site_visits');
