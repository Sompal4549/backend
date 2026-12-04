import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IJobOrderItem {
  sNo: number;
  description: string;
  qty: number;
  unit?: string;
  h?: string;
  w?: string;
  d?: string;
}

export interface IJobOrder extends Document {
  code: string;
  title: string;
  buyerName: string;
  buyerAddress: string;
  jobDetails: string;
  projectName: string;
  projectAddress: string;
  contactPerson: string;
  contactRole: string;
  contactNo: string;
  email: string;
  projectHead: string;
  estimateNo: string;
  estimateId?: Types.ObjectId | null;
  jobOrderNo: string;
  jobOrderDate: string;
  approvalStatus: string;
  jobDeadline: string;
  jobRequestBy: string;
  prodManager: string;
  crmCre: string;
  designer: string;
  firstRecee: string;
  supervisor: string;
  projectOrdNo: string;
  prodOrdNo: string;
  client?: Types.ObjectId | null;
  site?: Types.ObjectId | null;
  items: IJobOrderItem[];
  specialRemarks: string;
  specialInstructions: string;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'In Progress' | 'Completed' | 'Cancelled';
  createdBy: string;
  footerNote: string;
  signatures: any[];
}

const jobOrderItemSchema = new Schema<IJobOrderItem>(
  {
    sNo: { type: Number, default: 1 },
    description: { type: String, required: true, trim: true },
    qty: { type: Number, default: 1 },
    unit: { type: String, default: 'Nos', trim: true },
    h: { type: String, default: '', trim: true },
    w: { type: String, default: '', trim: true },
    d: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const jobOrderSchema = new Schema<IJobOrder>(
  {
    code: { type: String, unique: true, trim: true },
    title: { type: String, default: 'Job Order', trim: true },
    buyerName: { type: String, trim: true, default: '' },
    buyerAddress: { type: String, trim: true, default: '' },
    jobDetails: { type: String, trim: true, default: '' },
    projectName: { type: String, trim: true, default: '' },
    projectAddress: { type: String, trim: true, default: '' },
    contactPerson: { type: String, trim: true, default: '' },
    contactRole: { type: String, trim: true, default: '' },
    contactNo: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, default: '' },
    projectHead: { type: String, trim: true, default: '' },
    estimateNo: { type: String, trim: true, default: '' },
    estimateId: { type: Schema.Types.ObjectId, ref: 'Estimate', default: null },
    jobOrderNo: { type: String, trim: true, default: '' },
    jobOrderDate: { type: String, trim: true, default: '' },
    approvalStatus: { type: String, trim: true, default: 'Approved' },
    jobDeadline: { type: String, trim: true, default: '' },
    jobRequestBy: { type: String, trim: true, default: '' },
    prodManager: { type: String, trim: true, default: '' },
    crmCre: { type: String, trim: true, default: '' },
    designer: { type: String, trim: true, default: '' },
    firstRecee: { type: String, trim: true, default: '' },
    supervisor: { type: String, trim: true, default: '' },
    projectOrdNo: { type: String, trim: true, default: '' },
    prodOrdNo: { type: String, trim: true, default: '' },
    client: { type: Schema.Types.ObjectId, ref: 'Client', default: null },
    site: { type: Schema.Types.ObjectId, ref: 'Site', default: null },
    items: [jobOrderItemSchema],
    specialRemarks: { type: String, trim: true, default: '' },
    specialInstructions: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Draft', 'Pending Approval', 'Approved', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Approved',
    },
    createdBy: { type: String, default: 'Admin', trim: true },
    footerNote: { type: String, default: '' },
    signatures: { type: [Schema.Types.Mixed] as any, default: [] },
  },
  { timestamps: true }
);

jobOrderSchema.index({ createdAt: -1 });
jobOrderSchema.index({ code: 1, jobOrderNo: 1 });

jobOrderSchema.pre('save', async function (this: IJobOrder, next) {
  if (!this.code) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('JobOrder').countDocuments();
    const sequence = String(count + 1).padStart(4, '0');
    this.code = `JO-${year}-${sequence}`;
  }
  if (!this.jobOrderNo) {
    const shortYear = String(new Date().getFullYear()).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1);
    const count = await mongoose.model('JobOrder').countDocuments();
    const sequence = String(count + 1).padStart(3, '0');
    this.jobOrderNo = `DHIPL/JO/${shortYear}-${nextShortYear}/${sequence}`;
  }
  next();
});

export const JobOrderModel =
  mongoose.models.JobOrder || mongoose.model<IJobOrder>('JobOrder', jobOrderSchema);

export default JobOrderModel;
