import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ITaxInvoiceItem {
  sNo: number;
  description: string;
  subDescription?: string;
  hsn?: string;
  sac?: string;
  qty: number | string;
  unit?: string;
  h?: string;
  w?: string;
  sizeH?: string;
  sizeW?: string;
  rate: number;
  discount: number;
  amount: number;
  isPercentage?: boolean;
  percentage?: number;
}

export interface ITaxInvoice extends Document {
  code: string;
  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  poNo: string;
  deliveryChallanNo: string;
  supplyDate: string;
  ewayBillNo: string;
  placeOfSupply: string;
  stateOfSupply: string;
  reverseCharge: string;
  copyType: string;
  isInterstate: boolean;
  seller: {
    name: string;
    address: string;
    mobile: string;
    gstin: string;
  };
  buyer: {
    name: string;
    company: string;
    address: string;
    contactPerson: string;
    email: string;
    mobile: string;
    gstin: string;
    stateCode: string;
  };
  shipmentDetails: {
    groupHeader: string;
    placeOfSupply: string;
    contactPerson: string;
    contactNo: string;
    email: string;
    gstin: string;
    tableGroupTitle: string;
  };
  client?: Types.ObjectId | null;
  site?: Types.ObjectId | null;
  deliveryChallanId?: Types.ObjectId | null;
  productionOrderId?: Types.ObjectId | null;
  jobOrderId?: Types.ObjectId | null;
  estimateId?: Types.ObjectId | null;
  proformaInvoiceId?: Types.ObjectId | null;
  salesOrderId?: string;
  items: ITaxInvoiceItem[];
  hsnSummary: any[];
  subTotal: number;
  discountTotal: number;
  taxableAmount: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  roundOff: number;
  grandTotal: number;
  paymentReceived: number;
  amountInWords: string;
  bankDetails: {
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
  termsAndConditions: string;
  status: 'Draft' | 'Issued' | 'Paid' | 'Partially Paid' | 'Overdue' | 'Cancelled';
  createdBy: string;
}

const invoiceItemSchema = new Schema<ITaxInvoiceItem>(
  {
    sNo: { type: Number, default: 1 },
    description: { type: String, required: true, trim: true },
    subDescription: { type: String, default: '', trim: true },
    hsn: { type: String, default: '', trim: true },
    sac: { type: String, default: '', trim: true },
    qty: { type: Schema.Types.Mixed, default: 1 },
    unit: { type: String, default: 'Nos', trim: true },
    h: { type: String, default: '', trim: true },
    w: { type: String, default: '', trim: true },
    sizeH: { type: String, default: '', trim: true },
    sizeW: { type: String, default: '', trim: true },
    rate: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
    isPercentage: { type: Boolean, default: false },
    percentage: { type: Number, default: 0 },
  },
  { _id: true }
);

const taxInvoiceSchema = new Schema<ITaxInvoice>(
  {
    code: { type: String, unique: true, trim: true },
    invoiceNo: { type: String, unique: true, trim: true },
    invoiceDate: { type: String, default: '', trim: true },
    dueDate: { type: String, default: '', trim: true },
    poNo: { type: String, default: '', trim: true },
    deliveryChallanNo: { type: String, default: '', trim: true },
    supplyDate: { type: String, default: '', trim: true },
    ewayBillNo: { type: String, default: '', trim: true },
    placeOfSupply: { type: String, default: 'Delhi (07)', trim: true },
    stateOfSupply: { type: String, default: 'Delhi', trim: true },
    reverseCharge: { type: String, default: 'No', trim: true },
    copyType: { type: String, default: 'ORIGINAL INVOICE', trim: true },
    isInterstate: { type: Boolean, default: false },
    seller: {
      name: { type: String, default: 'Design House India Pvt. Ltd.', trim: true },
      address: { type: String, default: '', trim: true },
      mobile: { type: String, default: '', trim: true },
      gstin: { type: String, default: '', trim: true },
    },
    buyer: {
      name: { type: String, default: '', trim: true },
      company: { type: String, default: '', trim: true },
      address: { type: String, default: '', trim: true },
      contactPerson: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true },
      mobile: { type: String, default: '', trim: true },
      gstin: { type: String, default: '', trim: true },
      stateCode: { type: String, default: '09', trim: true },
    },
    shipmentDetails: {
      groupHeader: { type: String, default: '', trim: true },
      placeOfSupply: { type: String, default: '', trim: true },
      contactPerson: { type: String, default: '', trim: true },
      contactNo: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true },
      gstin: { type: String, default: '', trim: true },
      tableGroupTitle: { type: String, default: '', trim: true },
    },
    client: { type: Schema.Types.ObjectId, ref: 'Client', default: null },
    site: { type: Schema.Types.ObjectId, ref: 'Site', default: null },
    deliveryChallanId: { type: Schema.Types.ObjectId, ref: 'DeliveryChallan', default: null },
    productionOrderId: { type: Schema.Types.ObjectId, ref: 'ProductionOrder', default: null },
    jobOrderId: { type: Schema.Types.ObjectId, ref: 'JobOrder', default: null },
    estimateId: { type: Schema.Types.ObjectId, ref: 'Estimate', default: null },
    proformaInvoiceId: { type: Schema.Types.ObjectId, ref: 'CrmProformaInvoice', default: null },
    salesOrderId: { type: String, default: '', trim: true },
    items: [invoiceItemSchema],
    hsnSummary: { type: [Schema.Types.Mixed] as any, default: [] },
    subTotal: { type: Number, default: 0 },
    discountTotal: { type: Number, default: 0 },
    taxableAmount: { type: Number, default: 0 },
    cgstRate: { type: Number, default: 9 },
    cgstAmount: { type: Number, default: 0 },
    sgstRate: { type: Number, default: 9 },
    sgstAmount: { type: Number, default: 0 },
    igstRate: { type: Number, default: 0 },
    igstAmount: { type: Number, default: 0 },
    roundOff: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    paymentReceived: { type: Number, default: 0, min: 0 },
    amountInWords: { type: String, default: '', trim: true },
    bankDetails: {
      name: { type: String, default: 'Kotak Mahindra Bank', trim: true },
      bankName: { type: String, default: 'Kotak Mahindra Bank', trim: true },
      accountName: { type: String, default: 'Namo Gange Wellness Pvt. Ltd.', trim: true },
      accountNo: { type: String, default: '6812013962', trim: true },
      ifsc: { type: String, default: 'KKBK0004584', trim: true },
      ifscCode: { type: String, default: 'KKBK0004584', trim: true },
      branch: { type: String, default: 'Preet Vihar Delhi', trim: true },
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
    termsAndConditions: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['Draft', 'Issued', 'Paid', 'Partially Paid', 'Overdue', 'Cancelled'],
      default: 'Issued',
    },
    createdBy: { type: String, default: 'Admin', trim: true },
  },
  {
    timestamps: true,
  }
);

taxInvoiceSchema.index({ createdAt: -1 });
taxInvoiceSchema.index({ invoiceNo: 1, code: 1 });

taxInvoiceSchema.pre('save', async function (this: ITaxInvoice, next) {
  if (!this.code) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('TaxInvoice').countDocuments();
    const sequence = String(count + 1).padStart(4, '0');
    this.code = `INV-${year}-${sequence}`;
  }
  if (!this.invoiceNo) {
    const shortYear = String(new Date().getFullYear()).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1);
    const count = await mongoose.model('TaxInvoice').countDocuments();
    const sequence = String(count + 1).padStart(3, '0');
    this.invoiceNo = `DHIPL/INV/${shortYear}-${nextShortYear}/${sequence}`;
  }
  next();
});

export const TaxInvoiceModel =
  mongoose.models.TaxInvoice || mongoose.model<ITaxInvoice>('TaxInvoice', taxInvoiceSchema);

export default TaxInvoiceModel;
