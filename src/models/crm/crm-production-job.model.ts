import mongoose, { Document, Schema } from 'mongoose';

export interface ICrmProductionJob extends Document {
  id: string;
  salesOrder: string;
  client: string;
  product?: string;
  source?: string;
  quotationRef?: string;
  orderDate?: string;
  orderValue?: number;
  priority: string;
  workshop?: string;
  manager: string;
  assignee?: string;
  assignedBy?: string;
  plannedStart?: string;
  qcPlanned?: string;
  dispatchPlanned?: string;
  stageLabel: string;
  stageTone?: string;
  statusLabel: string;
  statusTone?: string;
  statusIcon?: string;
  progress: number;
  operations: string[];
  items: Record<string, any>[];
  plan: Record<string, any>[];
  materials: Record<string, any>[];
  timeline?: Record<string, any>[];
  qcReview?: Record<string, any>;
  dispatchInfo?: Record<string, any>;
  note?: string;
  attachments: Record<string, any>[];
  isDeleted?: boolean;
}

const crmProductionJobSchema = new Schema<ICrmProductionJob>(
  {
    id: { type: String, required: true, unique: true, index: true },
    salesOrder: { type: String, required: true, trim: true },
    client: { type: String, required: true, trim: true },
    product: { type: String },
    source: { type: String },
    quotationRef: { type: String },
    orderDate: { type: String },
    orderValue: { type: Number, default: 0 },
    priority: { type: String, default: 'Medium' },
    workshop: { type: String, default: 'Ghaziabad' },
    manager: { type: String, default: '' },
    assignee: { type: String },
    assignedBy: { type: String },
    plannedStart: { type: String },
    qcPlanned: { type: String },
    dispatchPlanned: { type: String },
    stageLabel: { type: String, default: 'Material planning' },
    stageTone: { type: String, default: 'info' },
    statusLabel: { type: String, default: 'In progress' },
    statusTone: { type: String, default: 'success' },
    statusIcon: { type: String, default: 'check' },
    progress: { type: Number, default: 0 },
    operations: { type: [String], default: [] },
    items: { type: [Schema.Types.Mixed], default: [] } as any,
    plan: { type: [Schema.Types.Mixed], default: [] } as any,
    materials: { type: [Schema.Types.Mixed], default: [] } as any,
    timeline: { type: [Schema.Types.Mixed], default: [] } as any,
    qcReview: { type: Schema.Types.Mixed },
    dispatchInfo: { type: Schema.Types.Mixed },
    note: { type: String },
    attachments: { type: [Schema.Types.Mixed], default: [] } as any,
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const CrmProductionJobModel =
  mongoose.models.CrmProductionJob ||
  mongoose.model<ICrmProductionJob>('CrmProductionJob', crmProductionJobSchema, 'crm_production_jobs');

export interface ICrmDispatch extends Document {
  id: string;
  salesOrder: string;
  jobId: string;
  client: string;
  qcStatus: string;
  unitsReleased: number;
  dispatchDate: string;
  deliveryExpected?: string;
  siteAddress?: string;
  contactPerson?: string;
  contactNumber?: string;
  lines: Record<string, any>[];
  transporter?: string;
  vehicleNo?: string;
  lrNumber?: string;
  freight?: number;
  paidBy?: string;
  responsible?: string;
  status: string;
  note?: string;
  attachments: Record<string, any>[];
  isDeleted?: boolean;
}

const crmDispatchSchema = new Schema<ICrmDispatch>(
  {
    id: { type: String, required: true, unique: true, index: true },
    salesOrder: { type: String, required: true },
    jobId: { type: String, required: true, index: true },
    client: { type: String, required: true },
    qcStatus: { type: String, required: true },
    unitsReleased: { type: Number, default: 0 },
    dispatchDate: { type: String, required: true },
    deliveryExpected: { type: String },
    siteAddress: { type: String },
    contactPerson: { type: String },
    contactNumber: { type: String },
    lines: { type: [Schema.Types.Mixed], default: [] } as any,
    transporter: { type: String },
    vehicleNo: { type: String },
    lrNumber: { type: String },
    freight: { type: Number, default: 0 },
    paidBy: { type: String },
    responsible: { type: String },
    status: { type: String, default: 'Packed' },
    note: { type: String },
    attachments: { type: [Schema.Types.Mixed], default: [] } as any,
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CrmDispatchModel =
  mongoose.models.CrmDispatch ||
  mongoose.model<ICrmDispatch>('CrmDispatch', crmDispatchSchema, 'crm_dispatches');
