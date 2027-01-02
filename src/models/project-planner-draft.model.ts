import { Schema, model, Document } from 'mongoose';

export interface IPlannerAttachment {
  attachmentId: string;
  privateFileId?: string | null;
  originalName: string;
  mimeType: string;
  size: number;
  scanState: 'QUARANTINED' | 'CLEAN' | 'REJECTED';
  uploadedAt: Date;
}

export interface IProjectPlannerDraft extends Document {
  draftId: string;
  ownerId: string | null;
  sessionKey: string | null;
  version: number;
  step: number;
  project: Record<string, unknown>;
  attachments: IPlannerAttachment[];
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const attachmentSchema = new Schema<IPlannerAttachment>(
  {
    attachmentId: { type: String, required: true },
    privateFileId: { type: String, default: null },
    originalName: { type: String, required: true, maxlength: 240 },
    mimeType: { type: String, required: true, maxlength: 120 },
    size: { type: Number, required: true, min: 1, max: 20 * 1024 * 1024 },
    scanState: {
      type: String,
      enum: ['QUARANTINED', 'CLEAN', 'REJECTED'],
      default: 'QUARANTINED',
    },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const projectPlannerDraftSchema = new Schema<IProjectPlannerDraft>(
  {
    draftId: { type: String, required: true, unique: true, index: true },
    ownerId: { type: String, default: null, index: true },
    sessionKey: { type: String, default: null, index: true },
    version: { type: Number, required: true, default: 1, min: 1 },
    step: { type: Number, required: true, default: 1, min: 1, max: 4 },
    project: { type: Schema.Types.Mixed, required: true, default: {} },
    attachments: { type: [attachmentSchema], default: [] },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      index: { expireAfterSeconds: 0 },
    },
  },
  { timestamps: true }
);

export const ProjectPlannerDraft = model<IProjectPlannerDraft>(
  'ProjectPlannerDraft',
  projectPlannerDraftSchema
);
