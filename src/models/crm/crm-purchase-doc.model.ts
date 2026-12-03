import mongoose, { Document, Schema } from 'mongoose';

export type PurchaseDocKind = 'request' | 'order' | 'vendor' | 'grn';

export interface ICrmPurchaseDoc extends Document {
  id: string;
  kind: PurchaseDocKind;
  status: string;
  statusTone?: string;
  statusIcon?: string;
  title?: string;
  linkedTo?: string;
  vendor?: string;
  supplier?: string;
  requestedBy?: string;
  department?: string;
  approver?: string;
  warehouse?: string;
  date?: string;
  dueDate?: string;
  totalAmount?: number;
  receivedSummary?: string;
  payload: Record<string, any>;
  isDeleted?: boolean;
}

const crmPurchaseDocSchema = new Schema<ICrmPurchaseDoc>(
  {
    id: { type: String, required: true, unique: true, index: true },
    kind: {
      type: String,
      enum: ['request', 'order', 'vendor', 'grn'],
      required: true,
      index: true,
    },
    status: { type: String, default: 'Open' },
    statusTone: { type: String, default: 'info' },
    statusIcon: { type: String, default: 'clock' },
    title: { type: String },
    linkedTo: { type: String },
    vendor: { type: String },
    supplier: { type: String },
    requestedBy: { type: String },
    department: { type: String },
    approver: { type: String },
    warehouse: { type: String },
    date: { type: String },
    dueDate: { type: String },
    totalAmount: { type: Number, default: 0 },
    receivedSummary: { type: String },
    payload: { type: Schema.Types.Mixed, required: true },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const CrmPurchaseDocModel =
  mongoose.models.CrmPurchaseDoc ||
  mongoose.model<ICrmPurchaseDoc>('CrmPurchaseDoc', crmPurchaseDocSchema, 'crm_purchase_docs');
