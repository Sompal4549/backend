import mongoose, { Document, Schema } from 'mongoose';

export interface ICrmServiceTicket extends Document {
  id: string;
  status: string;
  statusTone?: string;
  client: string;
  equipmentId?: string;
  equipment: string;
  salesOrder?: string;
  issue: string;
  subject?: string;
  category?: string;
  priority: string;
  resolution?: string;
  warranty?: { status: string; until: string };
  raisedOn: string;
  raisedBy?: string;
  owner: string;
  contact?: string;
  phone?: string;
  email?: string;
  address?: string;
  opportunity?: string;
  serviceType?: string;
  description?: string;
  dueLabel?: string;
  overdue?: boolean;
  timeline: Record<string, any>[];
  schedule?: Record<string, any>;
  parts: Record<string, any>[];
  closure?: Record<string, any>;
  isDeleted?: boolean;
}

const crmServiceTicketSchema = new Schema<ICrmServiceTicket>(
  {
    id: { type: String, required: true, unique: true, index: true },
    status: { type: String, default: 'Open' },
    statusTone: { type: String, default: 'info' },
    client: { type: String, required: true, trim: true },
    equipmentId: { type: String },
    equipment: { type: String, required: true },
    salesOrder: { type: String },
    issue: { type: String, required: true },
    subject: { type: String },
    category: { type: String },
    priority: { type: String, default: 'Normal' },
    resolution: { type: String, default: 'Not resolved' },
    warranty: { type: Schema.Types.Mixed },
    raisedOn: { type: String, required: true },
    raisedBy: { type: String },
    owner: { type: String, default: 'Udit Sharma' },
    contact: { type: String },
    phone: { type: String },
    email: { type: String },
    address: { type: String },
    opportunity: { type: String, default: '–' },
    serviceType: { type: String },
    description: { type: String },
    dueLabel: { type: String },
    overdue: { type: Boolean, default: false },
    timeline: { type: [Schema.Types.Mixed], default: [] } as any,
    schedule: { type: Schema.Types.Mixed },
    parts: { type: [Schema.Types.Mixed], default: [] } as any,
    closure: { type: Schema.Types.Mixed },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const CrmServiceTicketModel =
  mongoose.models.CrmServiceTicket ||
  mongoose.model<ICrmServiceTicket>('CrmServiceTicket', crmServiceTicketSchema, 'crm_service_tickets');
