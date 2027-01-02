import { Schema, model, Document } from 'mongoose';

export interface IEquipmentMapping {
  groupId: string;
  label: string;
  unit: 'Nos' | 'Set' | 'Unit' | 'Pkg';
  defaultVariant: string;
  productId: string | null;
  catalogueStatus: 'VERIFIED' | 'REVIEW_REQUIRED';
}

export interface IProjectPlannerConfig extends Document {
  key: string;
  policyVersion: string;
  abhyangaMinSqft: number;
  draftRetentionDays: number;
  equipmentMappings: IEquipmentMapping[];
  updatedBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const equipmentMappingSchema = new Schema<IEquipmentMapping>(
  {
    groupId: { type: String, required: true, maxlength: 60 },
    label: { type: String, required: true, maxlength: 160 },
    unit: { type: String, enum: ['Nos', 'Set', 'Unit', 'Pkg'], default: 'Nos' },
    defaultVariant: { type: String, required: true, maxlength: 120 },
    productId: { type: String, default: null, maxlength: 120 },
    catalogueStatus: {
      type: String,
      enum: ['VERIFIED', 'REVIEW_REQUIRED'],
      default: 'REVIEW_REQUIRED',
    },
  },
  { _id: false }
);

const projectPlannerConfigSchema = new Schema<IProjectPlannerConfig>(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    policyVersion: { type: String, required: true, default: '2027-01-v1', maxlength: 60 },
    abhyangaMinSqft: { type: Number, required: true, default: 120, min: 50, max: 500 },
    draftRetentionDays: { type: Number, required: true, default: 90, min: 7, max: 365 },
    equipmentMappings: { type: [equipmentMappingSchema], default: [] },
    updatedBy: { type: String, default: null, maxlength: 120 },
  },
  { timestamps: true }
);

export const ProjectPlannerConfig = model<IProjectPlannerConfig>(
  'ProjectPlannerConfig',
  projectPlannerConfigSchema
);
