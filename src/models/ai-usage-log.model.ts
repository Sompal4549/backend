import { Schema, model, Document } from 'mongoose';

export type AiProvider = 'openai' | 'gemini' | 'sarvam' | 'fallback';
export type AiService =
  | 'chatbot'
  | 'voice-calling'
  | 'speech-tts'
  | 'embeddings'
  | 'chat-moderation'
  | 'cv-evaluation'
  | 'profile-photo'
  | 'seo-audit'
  | 'content-audit'
  | 'keyword-planner'
  | 'draft-answers';
export type AiRequestStatus = 'success' | 'failed' | 'timeout' | 'fallback';

export interface IAiUsageLog extends Document {
  requestId: string;
  timestamp: Date;
  provider: AiProvider;
  modelName: string;
  service: AiService;
  feature?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  usageUnits?: number;
  usageUnitType?: 'chars' | 'seconds' | 'minutes' | 'requests';
  estimatedCostUsd?: number;
  estimatedCostInr?: number;
  latencyMs?: number;
  status: AiRequestStatus;
  errorCategory?: string;
  retryCount?: number;
  fallbackProvider?: AiProvider;
  environment?: string;
  ip?: string;
    sessionId?: string;
    createdAt: Date;
    updatedAt: Date;
}

const aiUsageLogSchema = new Schema<IAiUsageLog>(
  {
    requestId: { type: String, required: true, unique: true, index: true },
    timestamp: { type: Date, required: true, index: true },
    provider: {
      type: String,
      enum: ['openai', 'gemini', 'sarvam', 'fallback'],
      required: true,
      index: true,
    },
    modelName: { type: String, required: true, trim: true, index: true },
    service: {
      type: String,
      enum: [
        'chatbot',
        'voice-calling',
        'speech-tts',
        'embeddings',
        'chat-moderation',
        'cv-evaluation',
        'profile-photo',
        'seo-audit',
        'content-audit',
        'keyword-planner',
        'draft-answers',
      ],
      required: true,
      index: true,
    },
    feature: { type: String, trim: true },
    inputTokens: { type: Number },
    outputTokens: { type: Number },
    totalTokens: { type: Number },
    usageUnits: { type: Number },
    usageUnitType: { type: String, enum: ['chars', 'seconds', 'minutes', 'requests'] },
    estimatedCostUsd: { type: Number },
    estimatedCostInr: { type: Number },
    latencyMs: { type: Number },
    status: {
      type: String,
      enum: ['success', 'failed', 'timeout', 'fallback'],
      required: true,
      index: true,
    },
    errorCategory: { type: String, trim: true },
    retryCount: { type: Number, default: 0 },
    fallbackProvider: {
      type: String,
      enum: ['openai', 'gemini', 'sarvam', 'fallback'],
    },
    environment: { type: String, trim: true },
    ip: { type: String, trim: true },
    sessionId: { type: String, trim: true, index: true },
  },
  { timestamps: true },
);

aiUsageLogSchema.index({ timestamp: -1, provider: 1 });
aiUsageLogSchema.index({ service: 1, timestamp: -1 });
aiUsageLogSchema.index({ status: 1, timestamp: -1 });

export const AiUsageLogModel = model<IAiUsageLog>('AiUsageLog', aiUsageLogSchema);
