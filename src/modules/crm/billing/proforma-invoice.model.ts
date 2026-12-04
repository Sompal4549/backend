import mongoose, { Schema, type Document } from 'mongoose';

export interface IProformaItem {
  sNo: number;
  description: string;
  subDescription?: string;
  hsn?: string;
  qty: number;
  unit: string;
  h?: string;
  w?: string;
  rate: number;
  discount: number;
  amount: number;
  isPercentage?: boolean;
  percentage?: number;
}

export interface IProformaInvoice extends Document {
  code: string;
  proformaNo: string;
  proformaDate: string;
  supplyDate: string;
  placeOfSupply: string;
  stateOfSupply: string;
  reverseCharge: string;
  copyType: string;
  seller: {
    name: string;
    address: string;
    mobile: string;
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
  shipmentDetails: {
    groupHeader: string;
    contactPerson: string;
    contactNo: string;
    email: string;
    gstin: string;
  };
  client?: mongoose.Types.ObjectId | null;
  site?: mongoose.Types.ObjectId | null;
  sourceOrderId?: string;
  sourceEstimateId?: string;
  items: IProformaItem[];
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
  signatures: unknown[];
  registeredAddress: string;
  footerNote: string;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Converted' | 'Cancelled';
  createdBy: string;
}

const proformaItemSchema = new Schema<IProformaItem>(
  {
    sNo: { type: Number, default: 1 },
    description: { type: String, required: true, trim: true },
    subDescription: { type: String, default: '', trim: true },
    hsn: { type: String, default: '', trim: true },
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
  { _id: true },
);

const proformaInvoiceSchema = new Schema<IProformaInvoice>(
  {
    code: { type: String, unique: true, sparse: true, trim: true },
    proformaNo: { type: String, unique: true, sparse: true, trim: true },
    proformaDate: { type: String, default: '', trim: true },
    supplyDate: { type: String, default: '', trim: true },
    placeOfSupply: { type: String, default: 'Delhi', trim: true },
    stateOfSupply: { type: String, default: 'Delhi', trim: true },
    reverseCharge: { type: String, default: 'No', trim: true },
    copyType: { type: String, default: 'ORIGINAL PROFORMA', trim: true },
    seller: {
      name: { type: String, default: 'Design House India Pvt. Ltd.', trim: true },
      address: { type: String, default: '', trim: true },
      mobile: { type: String, default: '', trim: true },
      gstin: { type: String, default: '', trim: true },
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
    client: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    site: { type: Schema.Types.ObjectId, default: null },
    sourceOrderId: { type: String, default: '', trim: true },
    sourceEstimateId: { type: String, default: '', trim: true },
    items: [proformaItemSchema],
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
    amountInWords: { type: String, default: '', trim: true },
    bankDetails: {
      title: { type: String, default: 'NGWPL BANK DETAILS', trim: true },
      name: { type: String, default: 'Kotak Mahindra Bank', trim: true },
      bankName: { type: String, default: 'Kotak Mahindra Bank', trim: true },
      accountName: { type: String, default: 'Namo Gange Wellness Pvt. Ltd.', trim: true },
      accountNo: { type: String, default: '6812013962', trim: true },
      ifsc: { type: String, default: 'KKBK0004584', trim: true },
      ifscCode: { type: String, default: 'KKBK0004584', trim: true },
      branch: { type: String, default: 'MG Road', trim: true },
    },
    conditions: { type: [String], default: [] },
    paymentTerms: { type: [String], default: [] },
    signatures: { type: [Schema.Types.Mixed], default: [] },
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
      enum: ['Draft', 'Sent', 'Accepted', 'Converted', 'Cancelled'],
      default: 'Draft',
    },
    createdBy: { type: String, default: 'Admin', trim: true },
  },
  { timestamps: true },
);

export const CrmProformaInvoiceModel =
  mongoose.models.CrmProformaInvoice ||
  mongoose.model<IProformaInvoice>('CrmProformaInvoice', proformaInvoiceSchema);
