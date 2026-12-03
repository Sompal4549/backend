import mongoose, { Document, Schema } from 'mongoose';

export interface ICrmAttendanceDay extends Document {
  date: string;
  teamSize: number;
  summary: { present: number; leave: number; absent: number };
  rows: Record<string, any>[];
}

const crmAttendanceSchema = new Schema<ICrmAttendanceDay>(
  {
    date: { type: String, required: true, unique: true, index: true },
    teamSize: { type: Number, default: 0 },
    summary: { type: Schema.Types.Mixed, required: true },
    rows: { type: [Schema.Types.Mixed], default: [] } as any,
  },
  { timestamps: true }
);

export const CrmAttendanceModel =
  mongoose.models.CrmAttendance ||
  mongoose.model<ICrmAttendanceDay>('CrmAttendance', crmAttendanceSchema, 'crm_attendance');

export interface ICrmLeaveRequest extends Document {
  id: string;
  userId?: string;
  staffId: string;
  staffName: string;
  department: string;
  reportingManager?: string;
  period: string;
  startDate?: string;
  endDate?: string;
  days: number;
  balanceBefore?: number;
  balanceAfter?: number;
  category: string;
  reason: string;
  status: string;
  appliedOn: string;
  decisionComment?: string;
  decidedBy?: string;
  decidedAt?: string;
  isDeleted?: boolean;
}

const crmLeaveRequestSchema = new Schema<ICrmLeaveRequest>(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    staffId: { type: String, required: true, index: true },
    staffName: { type: String, required: true },
    department: { type: String, default: 'General' },
    reportingManager: { type: String, default: 'Vijay Sharma' },
    period: { type: String, required: true },
    startDate: { type: String },
    endDate: { type: String },
    days: { type: Number, required: true },
    balanceBefore: { type: Number, default: 14 },
    balanceAfter: { type: Number },
    category: { type: String, default: 'Casual Leave' },
    reason: { type: String, required: true },
    status: { type: String, default: 'Pending Approval' },
    appliedOn: { type: String, required: true },
    decisionComment: { type: String },
    decidedBy: { type: String },
    decidedAt: { type: String },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CrmLeaveRequestModel =
  mongoose.models.CrmLeaveRequest ||
  mongoose.model<ICrmLeaveRequest>('CrmLeaveRequest', crmLeaveRequestSchema, 'crm_leave_requests');

export interface ICrmOfficeRequest extends Document {
  id: string;
  subject: string;
  type: string;
  branch?: string;
  raisedBy: string;
  assignedTo?: string;
  priority?: string;
  raisedOn: string;
  due: string;
  estimate?: number;
  actualCost?: number;
  status: string;
  statusTone?: string;
  description?: string;
  approvalBy?: string;
  isDeleted?: boolean;
}

const crmOfficeRequestSchema = new Schema<ICrmOfficeRequest>(
  {
    id: { type: String, required: true, unique: true, index: true },
    subject: { type: String, required: true },
    type: { type: String, required: true },
    branch: { type: String, default: 'Ghaziabad' },
    raisedBy: { type: String, required: true },
    assignedTo: { type: String, default: '' },
    priority: { type: String, default: 'Normal' },
    raisedOn: { type: String, required: true },
    due: { type: String, required: true },
    estimate: { type: Number, default: 0 },
    actualCost: { type: Number, default: 0 },
    status: { type: String, default: 'Review pending' },
    statusTone: { type: String, default: 'accent' },
    description: { type: String, default: '' },
    approvalBy: { type: String },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CrmOfficeRequestModel =
  mongoose.models.CrmOfficeRequest ||
  mongoose.model<ICrmOfficeRequest>('CrmOfficeRequest', crmOfficeRequestSchema, 'crm_office_requests');
