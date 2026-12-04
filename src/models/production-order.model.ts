import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IProductionOrderItem {
  sNo: number;
  description: string;
  qty: number;
  unit?: string;
  h?: string;
  w?: string;
  d?: string;
}

export interface IProductionOrder extends Document {
  code: string;
  title: string;
  buyerName: string;
  buyerAddress: string;
  projectName: string;
  projectAddress: string;
  contactPerson: string;
  contactRole: string;
  contactNo: string;
  email: string;
  jobOrderNo: string;
  brandName: string;
  prodOrdNo: string;
  prodOrdDate: string;
  estimateNo: string;
  estimateId?: Types.ObjectId | null;
  jobOrderId?: Types.ObjectId | null;
  approvalStatus: string;
  projectHead: string;
  crmCreName: string;
  prodIncharge: string;
  designerName: string;
  supervisorName: string;
  lastReceeBy: string;
  prodDeadline: string;
  dispatchDate: string;
  copyType: string;
  client?: Types.ObjectId | null;
  site?: Types.ObjectId | null;
  items: IProductionOrderItem[];
  specialRemarks: string;
  specialInstructions: string;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'In Production' | 'Ready for Dispatch' | 'Dispatched' | 'Completed' | 'Archived';
  createdBy: string;
  footerNote: string;
  signatures: any[];
}

const productionOrderItemSchema = new Schema<IProductionOrderItem>(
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

const productionOrderSchema = new Schema<IProductionOrder>(
  {
    code: { type: String, unique: true, trim: true },
    title: { type: String, default: 'Production Order', trim: true },
    buyerName: { type: String, trim: true, default: '' },
    buyerAddress: { type: String, trim: true, default: '' },
    projectName: { type: String, trim: true, default: '' },
    projectAddress: { type: String, trim: true, default: '' },
    contactPerson: { type: String, trim: true, default: '' },
    contactRole: { type: String, trim: true, default: '' },
    contactNo: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, default: '' },
    jobOrderNo: { type: String, trim: true, default: '' },
    brandName: { type: String, trim: true, default: 'Kel Home 2.0' },
    prodOrdNo: { type: String, trim: true, default: '' },
    prodOrdDate: { type: String, trim: true, default: '' },
    estimateNo: { type: String, trim: true, default: '' },
    estimateId: { type: Schema.Types.ObjectId, ref: 'Estimate', default: null },
    jobOrderId: { type: Schema.Types.ObjectId, ref: 'JobOrder', default: null },
    approvalStatus: { type: String, trim: true, default: 'Approved' },
    projectHead: { type: String, trim: true, default: '' },
    crmCreName: { type: String, trim: true, default: '' },
    prodIncharge: { type: String, trim: true, default: '' },
    designerName: { type: String, trim: true, default: '' },
    supervisorName: { type: String, trim: true, default: '' },
    lastReceeBy: { type: String, trim: true, default: '' },
    prodDeadline: { type: String, trim: true, default: '' },
    dispatchDate: { type: String, trim: true, default: '' },
    copyType: { type: String, trim: true, default: 'ORIGINAL PRODUCTION ORDER' },
    client: { type: Schema.Types.ObjectId, ref: 'Client', default: null },
    site: { type: Schema.Types.ObjectId, ref: 'Site', default: null },
    items: [productionOrderItemSchema],
    specialRemarks: { type: String, trim: true, default: 'Go with Production Drawings.' },
    specialInstructions: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Draft', 'Pending Approval', 'Approved', 'In Production', 'Ready for Dispatch', 'Dispatched', 'Completed', 'Archived'],
      default: 'Approved',
    },
    createdBy: { type: String, default: 'Admin', trim: true },
    footerNote: { type: String, default: '' },
    signatures: { type: [Schema.Types.Mixed] as any, default: [] },
  },
  { timestamps: true }
);

productionOrderSchema.index({ createdAt: -1 });
productionOrderSchema.index({ code: 1, prodOrdNo: 1 });

productionOrderSchema.pre('save', async function (this: IProductionOrder, next) {
  if (!this.code) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('ProductionOrder').countDocuments();
    const sequence = String(count + 1).padStart(4, '0');
    this.code = `PO-${year}-${sequence}`;
  }
  if (!this.prodOrdNo) {
    const shortYear = String(new Date().getFullYear()).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1);
    const count = await mongoose.model('ProductionOrder').countDocuments();
    this.prodOrdNo = `PROD/${shortYear}-${nextShortYear}/${count + 101}`;
  }
  next();
});

export const ProductionOrderModel =
  mongoose.models.ProductionOrder || mongoose.model<IProductionOrder>('ProductionOrder', productionOrderSchema);

export default ProductionOrderModel;
