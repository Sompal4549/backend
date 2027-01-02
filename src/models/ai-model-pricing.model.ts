import { Schema, model, Document } from 'mongoose';

export type AiPricingUnit = 'tokens' | 'chars' | 'seconds' | 'minutes' | 'requests';

export interface IAiModelPricing extends Document {
  provider: string;
  modelName: string;
  unit: AiPricingUnit;
  inputPricePer1M?: number;
  outputPricePer1M?: number;
  pricePerUnit?: number;
  currency: string;
  effectiveFrom: Date;
  effectiveTo?: Date;
  isActive: boolean;
    source?: 'provider-reported' | 'estimated';
    createdAt: Date;
    updatedAt: Date;
}

const aiModelPricingSchema = new Schema<IAiModelPricing>(
  {
    provider: { type: String, required: true, index: true },
    modelName: { type: String, required: true, index: true },
    unit: { type: String, enum: ['tokens', 'chars', 'seconds', 'minutes', 'requests'], required: true },
    inputPricePer1M: { type: Number },
    outputPricePer1M: { type: Number },
    pricePerUnit: { type: Number },
    currency: { type: String, default: 'USD' },
    effectiveFrom: { type: Date, required: true, default: Date.now },
    effectiveTo: { type: Date },
    isActive: { type: Boolean, default: true },
    source: { type: String, enum: ['provider-reported', 'estimated'], default: 'estimated' },
  },
  { timestamps: true },
);

aiModelPricingSchema.index({ provider: 1, modelName: 1, effectiveFrom: -1 });
aiModelPricingSchema.index({ isActive: 1, provider: 1 });

export const AiModelPricingModel = model<IAiModelPricing>('AiModelPricing', aiModelPricingSchema);
