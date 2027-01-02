import { Schema, model, Document } from 'mongoose';

export interface IAiBudget extends Document {
  provider?: string;
  modelName?: string;
    service?: string;
    dailyLimitUsd: number;
    monthlyLimitUsd: number;
    alertThresholds: number[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const aiBudgetSchema = new Schema<IAiBudget>(
  {
    provider: { type: String, trim: true, index: true },
    modelName: { type: String, trim: true },
    service: { type: String, trim: true },
    dailyLimitUsd: { type: Number, default: 0 },
    monthlyLimitUsd: { type: Number, default: 0 },
    alertThresholds: { type: [Number], default: [50, 75, 90, 100] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

aiBudgetSchema.index({ provider: 1, modelName: 1, service: 1 });

export const AiBudgetModel = model<IAiBudget>('AiBudget', aiBudgetSchema);
