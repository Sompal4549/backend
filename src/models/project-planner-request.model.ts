import { Schema, model, Document } from 'mongoose';

export type PlannerRequestIntent = 'CONSULTATION' | 'BOQ';
export type PlannerRequestState =
  | 'REQUESTED'
  | 'ASSIGNED'
  | 'REVIEW'
  | 'QUOTED'
  | 'CLOSED';

export interface IPlannerNote {
  text: string;
  addedBy: string;
  addedAt: Date;
}

export interface IProjectPlannerRequest extends Document {
  requestId: string;
  draftId: string | null;
  idempotencyKey: string;
  intent: PlannerRequestIntent;
  state: PlannerRequestState;
  contact: {
    name: string;
    email: string;
    code: string;
    mobile: string;
    phoneE164: string;
    city: string;
    region: string;
    method: string;
    time: string;
    notes: string;
  };
  consent: {
    accepted: boolean;
    policyVersion: string;
    capturedAt: Date;
  };
  project: Record<string, unknown>;
  assignedTo: string | null;
  crmLeadId?: string | null;
  adminNotes: IPlannerNote[];
  notifications: {
    emailSent: boolean;
    waSent: boolean;
    internalSent: boolean;
    retryCount: number;
    lastAttemptAt: Date | null;
  };
  receivedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<IPlannerNote>(
  {
    text: { type: String, required: true, maxlength: 2000 },
    addedBy: { type: String, required: true, maxlength: 120 },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const projectPlannerRequestSchema = new Schema<IProjectPlannerRequest>(
  {
    requestId: { type: String, required: true, unique: true, index: true },
    draftId: { type: String, default: null, index: true },
    idempotencyKey: { type: String, required: true, unique: true, index: true },
    intent: {
      type: String,
      enum: ['CONSULTATION', 'BOQ'],
      required: true,
      index: true,
    },
    state: {
      type: String,
      enum: ['REQUESTED', 'ASSIGNED', 'REVIEW', 'QUOTED', 'CLOSED'],
      default: 'REQUESTED',
      index: true,
    },
    contact: {
      name: { type: String, required: true, maxlength: 120 },
      email: { type: String, required: true, maxlength: 254, lowercase: true },
      code: { type: String, required: true, maxlength: 12 },
      mobile: { type: String, required: true, maxlength: 20 },
      phoneE164: { type: String, required: true, maxlength: 16 },
      city: { type: String, required: true, maxlength: 80 },
      region: { type: String, required: true, maxlength: 80 },
      method: { type: String, default: '', maxlength: 40 },
      time: { type: String, default: '', maxlength: 40 },
      notes: { type: String, default: '', maxlength: 2000 },
    },
    consent: {
      accepted: { type: Boolean, required: true },
      policyVersion: { type: String, required: true, maxlength: 60 },
      capturedAt: { type: Date, required: true, default: Date.now },
    },
    project: { type: Schema.Types.Mixed, required: true, default: {} },
    assignedTo: { type: String, default: null, maxlength: 120 },
    crmLeadId: { type: String, default: null, maxlength: 64 },
    adminNotes: { type: [noteSchema], default: [] },
    notifications: {
      emailSent: { type: Boolean, default: false },
      waSent: { type: Boolean, default: false },
      internalSent: { type: Boolean, default: false },
      retryCount: { type: Number, default: 0 },
      lastAttemptAt: { type: Date, default: null },
    },
    receivedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

projectPlannerRequestSchema.index({ createdAt: -1 });

export const ProjectPlannerRequest = model<IProjectPlannerRequest>(
  'ProjectPlannerRequest',
  projectPlannerRequestSchema
);
