import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IDeliveryChallanItem {
  sNo: number;
  description: string;
  subDescription?: string;
  hsn?: string;
  sac?: string;
  qty: number;
  unit?: string;
  h?: string;
  w?: string;
  rate: number;
  discount: number;
  amount: number;
  isPercentage?: boolean;
  percentage?: number;
}

export interface IDeliveryChallan extends Document {
  code: string;
  challanNo: string;
  challanDate: string;
  challanType: string;
  typeOfSupply: string;
  poNo: string;
  biltyNo: string;
  vehicleNo: string;
  eWayBillNo: string;
  placeOfSupply: string;
  stateCode: string;
  seller: {
    name: string;
    address: string;
    mobile: string;
    gstin: string;
    email: string;
  };
  buyer: {
    name: string;
    address: string;
    contactPerson: string;
    email: string;
    mobile: string;
    gstin: string;
    stateCode: string;
  };
  shipmentDetails: {
    groupHeader: string;
    contactPerson: string;
    contactNo: string;
    email: string;
    gstin: string;
  };
  client?: Types.ObjectId | null;
  site?: Types.ObjectId | null;
  productionOrderId?: Types.ObjectId | null;
  jobOrderId?: Types.ObjectId | null;
  estimateId?: Types.ObjectId | null;
  proformaInvoiceId?: Types.ObjectId | null;
  items: IDeliveryChallanItem[];
  subTotal: number;
  taxableAmount: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  roundOff: number;
  grandTotal: number;
  amountInWords: string;
  bankDetails: {
    title: string;
    name: string;
    bankName: string;
    accountName: string;
    accountNo: string;
    ifsc: string;
    ifscCode: string;
    branch: string;
  };
  conditions: string[];
  paymentTerms: string[];
  signatures: any[];
  registeredAddress: string;
  footerNote: string;
  status: 'Draft' | 'Issued' | 'In Transit' | 'Delivered' | 'Cancelled';
  createdBy: string;
}

const challanItemSchema = new Schema<IDeliveryChallanItem>(
  {
    sNo: { type: Number, default: 1 },
    description: { type: String, required: true, trim: true },
    subDescription: { type: String, default: '', trim: true },
    hsn: { type: String, default: '', trim: true },
    sac: { type: String, default: '', trim: true },
    qty: { type: Number, default: 1 },
    unit: { type: String, default: 'Nos', trim: true },
    h: { type: String, default: '', trim: true },
    w: { type: String, default: '', trim: true },
    rate: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
    isPercentage: { type: Boolean, default: false },
    percentage: { type: Number, default: 0 },
  },
  { _id: true }
);

const deliveryChallanSchema = new Schema<IDeliveryChallan>(
  {
    code: { type: String, unique: true, trim: true },
    challanNo: { type: String, unique: true, trim: true },
    challanDate: { type: String, default: '', trim: true },
    challanType: { type: String, default: 'Delivery Challan / Gate Pass', trim: true },
    typeOfSupply: { type: String, default: 'Inter-State', trim: true },
    poNo: { type: String, default: '', trim: true },
    biltyNo: { type: String, default: '', trim: true },
    vehicleNo: { type: String, default: '', trim: true },
    eWayBillNo: { type: String, default: '', trim: true },
    placeOfSupply: { type: String, default: 'Delhi', trim: true },
    stateCode: { type: String, default: '07', trim: true },
    seller: {
      name: { type: String, default: 'Design House India Pvt. Ltd.', trim: true },
      address: { type: String, default: '', trim: true },
      mobile: { type: String, default: '', trim: true },
      gstin: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true },
    },
    buyer: {
      name: { type: String, default: '', trim: true },
      address: { type: String, default: '', trim: true },
      contactPerson: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true },
      mobile: { type: String, default: '', trim: true },
      gstin: { type: String, default: '', trim: true },
      stateCode: { type: String, default: '07', trim: true },
    },
    shipmentDetails: {
      groupHeader: { type: String, default: '', trim: true },
      contactPerson: { type: String, default: '', trim: true },
      contactNo: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true },
      gstin: { type: String, default: '', trim: true },
    },
    client: { type: Schema.Types.ObjectId, ref: 'Client', default: null },
    site: { type: Schema.Types.ObjectId, ref: 'Site', default: null },
    productionOrderId: { type: Schema.Types.ObjectId, ref: 'ProductionOrder', default: null },
    jobOrderId: { type: Schema.Types.ObjectId, ref: 'JobOrder', default: null },
    estimateId: { type: Schema.Types.ObjectId, ref: 'Estimate', default: null },
    proformaInvoiceId: { type: Schema.Types.ObjectId, ref: 'CrmProformaInvoice', default: null },
    items: [challanItemSchema],
    subTotal: { type: Number, default: 0 },
    taxableAmount: { type: Number, default: 0 },
    cgstRate: { type: Number, default: 9 },
    cgstAmount: { type: Number, default: 0 },
    sgstRate: { type: Number, default: 9 },
    sgstAmount: { type: Number, default: 0 },
    igstRate: { type: Number, default: 0 },
    igstAmount: { type: Number, default: 0 },
    roundOff: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    amountInWords: { type: String, default: '', trim: true },
    bankDetails: {
      title: { type: String, default: 'NGWPL BANK DETAILS', trim: true },
      name: { type: String, default: 'Punjab National Bank', trim: true },
      bankName: { type: String, default: 'Punjab National Bank', trim: true },
      accountName: { type: String, default: 'Design House India Pvt. Ltd.', trim: true },
      accountNo: { type: String, default: '12005015000779', trim: true },
      ifsc: { type: String, default: 'PUNB0034100', trim: true },
      ifscCode: { type: String, default: 'PUNB0034100', trim: true },
      branch: { type: String, default: 'Ghaziabad, Mohan nagar', trim: true },
    },
    conditions: { type: [String], default: [] },
    paymentTerms: { type: [String], default: [] },
    signatures: { type: [Schema.Types.Mixed] as any, default: [] },
    registeredAddress: {
      type: String,
      default: 'First Floor, E-1, Opposite KFC, Kalkaji Main Market, South Delhi-110019, Delhi, India',
      trim: true,
    },
    footerNote: {
      type: String,
      default: 'This is a computer generated document and does not require a physical signature.',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Draft', 'Issued', 'In Transit', 'Delivered', 'Cancelled'],
      default: 'Issued',
    },
    createdBy: { type: String, default: 'Admin', trim: true },
  },
  { timestamps: true }
);

deliveryChallanSchema.index({ createdAt: -1 });
deliveryChallanSchema.index({ challanNo: 1, code: 1 });

deliveryChallanSchema.pre('save', async function (this: IDeliveryChallan, next) {
  if (!this.code) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('DeliveryChallan').countDocuments();
    const sequence = String(count + 1).padStart(4, '0');
    this.code = `DC-${year}-${sequence}`;
  }
  if (!this.challanNo) {
    const shortYear = String(new Date().getFullYear()).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1);
    const count = await mongoose.model('DeliveryChallan').countDocuments();
    const sequence = String(count + 1).padStart(3, '0');
    this.challanNo = `DHIPL/DC/${shortYear}-${nextShortYear}/${sequence}`;
  }
  next();
});

export const DeliveryChallanModel =
  mongoose.models.DeliveryChallan || mongoose.model<IDeliveryChallan>('DeliveryChallan', deliveryChallanSchema);

export default DeliveryChallanModel;
