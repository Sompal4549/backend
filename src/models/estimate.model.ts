import mongoose, { Schema, Document } from 'mongoose';

export interface IEstimateItem {
  sNo: number;
  description: string;
  subDescription?: string;
  hsn: string;
  qty: number;
  unit: string;
  sizeH: string;
  sizeW: string;
  rate: number;
  discount: number;
  amount: number;
  itemValueForTax?: number;
  gstPercent?: number;
}

export interface IEstimateSignature {
  title: string;
  body: string;
  footer: string;
  isCompanySignature: boolean;
}

export interface IEstimate extends Document {
  clientId?: mongoose.Types.ObjectId | null;
  code: string;
  estimateNo: string;
  proformaInvoiceNo: string;
  supplyDate: string;
  saleType: string;
  mode: 'Default' | 'Custom';
  seller: {
    name: string;
    address: string;
    mobile: string;
    email?: string;
    website?: string;
    gstin: string;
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
  estimateDetails: {
    estimateNo: string;
    estimateDate: string;
    typeOfSupply: string;
    supplyDate: string;
    createdDate: string;
    createdTime: string;
    createdBy: string;
    placeOfSupply: string;
    stateCode: string;
    contactNo: string;
    stateOfSupply: string;
    reverseCharge: string;
    copyType: string;
  };
  shipmentDetails: {
    groupHeader: string;
    contactPerson: string;
    contactNo: string;
    email: string;
    gstin: string;
  };
  items: IEstimateItem[];
  totalBasicAmount: number;
  totalDiscountAmount: number;
  taxableAmount: number;
  totalGstAmount: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  roundOff: number;
  grandTotal: number;
  amountInWords: string;
  conditions: string[];
  paymentTerms: string[];
  bankDetails: {
    title: string;
    name: string;
    accountName: string;
    accountNo: string;
    ifsc: string;
    branch: string;
  };
  signatures: IEstimateSignature[];
  footerNote: string;
  companySignatureUrl?: string | null;
  clientSignatureUrl?: string | null;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Invoiced' | 'Cancelled';
  createdBy: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const estimateItemSchema = new Schema<IEstimateItem>(
  {
    sNo: { type: Number, default: 1 },
    description: { type: String, required: true, trim: true },
    subDescription: { type: String, default: '', trim: true },
    hsn: { type: String, default: '998596', trim: true },
    qty: { type: Number, default: 1 },
    unit: { type: String, default: 'Nos', trim: true },
    sizeH: { type: String, default: '', trim: true },
    sizeW: { type: String, default: '', trim: true },
    rate: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
    itemValueForTax: { type: Number },
    gstPercent: { type: Number, default: 18 },
  },
  { _id: false }
);

const estimateSignatureSchema = new Schema<IEstimateSignature>(
  {
    title: { type: String, default: '' },
    body: { type: String, default: '' },
    footer: { type: String, default: 'Authorized Signatory' },
    isCompanySignature: { type: Boolean, default: false },
  },
  { _id: false }
);

const estimateSchema = new Schema<IEstimate>(
  {
    clientId: { type: Schema.Types.ObjectId, ref: 'Client', default: null, index: true },
    code: { type: String, unique: true, trim: true, index: true },
    estimateNo: { type: String, unique: true, trim: true, index: true },
    proformaInvoiceNo: { type: String, default: '', trim: true },
    supplyDate: { type: String, default: '', trim: true },
    saleType: { type: String, default: 'INTERSTATE', trim: true },
    mode: { type: String, enum: ['Default', 'Custom'], default: 'Default' },
    seller: {
      name: { type: String, default: 'Design House India Pvt. Ltd.', trim: true },
      address: { type: String, default: '', trim: true },
      mobile: { type: String, default: '9810247319', trim: true },
      email: { type: String, default: 'info@namogangewellness.com', trim: true },
      website: { type: String, default: 'www.namogangewellness.com', trim: true },
      gstin: { type: String, default: '09AAECD0317J1ZU', trim: true },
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
    estimateDetails: {
      estimateNo: { type: String, default: '', trim: true },
      estimateDate: { type: String, default: '', trim: true },
      typeOfSupply: { type: String, default: 'INTERSTATE', trim: true },
      supplyDate: { type: String, default: '', trim: true },
      createdDate: { type: String, default: '', trim: true },
      createdTime: { type: String, default: '', trim: true },
      createdBy: { type: String, default: 'Nidhi Sharma', trim: true },
      placeOfSupply: { type: String, default: 'Delhi', trim: true },
      stateCode: { type: String, default: '07', trim: true },
      contactNo: { type: String, default: '9220408164', trim: true },
      stateOfSupply: { type: String, default: 'Delhi', trim: true },
      reverseCharge: { type: String, default: 'No', trim: true },
      copyType: { type: String, default: 'ORIGINAL ESTIMATE', trim: true },
    },
    shipmentDetails: {
      groupHeader: { type: String, default: '', trim: true },
      contactPerson: { type: String, default: '', trim: true },
      contactNo: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true },
      gstin: { type: String, default: '', trim: true },
    },
    items: { type: [estimateItemSchema], default: [] },
    totalBasicAmount: { type: Number, default: 0 },
    totalDiscountAmount: { type: Number, default: 0 },
    taxableAmount: { type: Number, default: 0 },
    totalGstAmount: { type: Number, default: 0 },
    cgstRate: { type: Number, default: 9 },
    cgstAmount: { type: Number, default: 0 },
    sgstRate: { type: Number, default: 9 },
    sgstAmount: { type: Number, default: 0 },
    igstRate: { type: Number, default: 0 },
    igstAmount: { type: Number, default: 0 },
    roundOff: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    amountInWords: { type: String, default: '', trim: true },
    conditions: { type: [String], default: [] },
    paymentTerms: { type: [String], default: [] },
    bankDetails: {
      title: { type: String, default: 'NGWPL BANK DETAILS', trim: true },
      name: { type: String, default: 'Punjab National Bank', trim: true },
      accountName: { type: String, default: 'Design House India Pvt. Ltd.', trim: true },
      accountNo: { type: String, default: '12005015000779', trim: true },
      ifsc: { type: String, default: 'PUNB0034100', trim: true },
      branch: { type: String, default: 'Ghaziabad, Mohan nagar', trim: true },
    },
    signatures: { type: [estimateSignatureSchema], default: [] },
    footerNote: {
      type: String,
      default: 'This is a computer generated document and does not require a physical signature.',
      trim: true,
    },
    companySignatureUrl: { type: String, default: null },
    clientSignatureUrl: { type: String, default: null },
    status: {
      type: String,
      enum: ['Draft', 'Sent', 'Accepted', 'Invoiced', 'Cancelled'],
      default: 'Draft',
    },
    createdBy: { type: String, default: 'Admin', trim: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

estimateSchema.index({ createdAt: -1 });

estimateSchema.pre('save', async function (next) {
  if (!this.code) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Estimate').countDocuments();
    const sequence = String(count + 1).padStart(4, '0');
    this.code = `EST-${year}-${sequence}`;
  }
  if (!this.estimateNo) {
    const shortYear = String(new Date().getFullYear()).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1).padStart(2, '0');
    const count = await mongoose.model('Estimate').countDocuments();
    const sequence = String(count + 1).padStart(3, '0');
    this.estimateNo = this.estimateDetails?.estimateNo || `DHIPL/EST/${shortYear}-${nextShortYear}/${sequence}`;
  }
  if (!this.proformaInvoiceNo) {
    this.proformaInvoiceNo = this.estimateNo;
  }
  next();
});

export const EstimateModel =
  mongoose.models.Estimate || mongoose.model<IEstimate>('Estimate', estimateSchema);

export default EstimateModel;
