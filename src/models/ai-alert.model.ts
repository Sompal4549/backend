import { Schema, model, Document } from 'mongoose';

export type AiAlertType =
  | 'auth_failure'
  | 'provider_downtime'
  | 'usage_spike'
  | 'high_latency'
  | 'high_error_rate'
  | 'budget_warning'
  | 'tts_fallback'
  | 'quota_warning';
export type AiAlertSeverity = 'critical' | 'warning' | 'info';

export interface IAiAlert extends Document {
  provider?: string;
  service?: string;
  type: AiAlertType;
  severity: AiAlertSeverity;
    message: string;
    resolved: boolean;
    resolvedAt?: Date;
    metadata?: Record<string, unknown>;
    createdAt: Date;
    updatedAt: Date;
}

const aiAlertSchema = new Schema<IAiAlert>(
  {
    provider: { type: String, trim: true, index: true },
    service: { type: String, trim: true, index: true },
    type: {
      type: String,
      enum: [
        'auth_failure',
        'provider_downtime',
        'usage_spike',
        'high_latency',
        'high_error_rate',
        'budget_warning',
        'tts_fallback',
        'quota_warning',
      ],
      required: true,
      index: true,
    },
    severity: {
      type: String,
      enum: ['critical', 'warning', 'info'],
      required: true,
      index: true,
    },
    message: { type: String, required: true, trim: true },
    resolved: { type: Boolean, default: false, index: true },
    resolvedAt: { type: Date },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

aiAlertSchema.index({ createdAt: -1 });
aiAlertSchema.index({ severity: 1, resolved: 1 });

export const AiAlertModel = model<IAiAlert>('AiAlert', aiAlertSchema);
