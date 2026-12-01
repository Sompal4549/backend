import mongoose, { Schema, type Document } from 'mongoose';

export interface ICreditNoteItem {
  sNo: number;
  description: string;
  subDescription?: string;
  hsn?: string;
  qty: number;
  unit: string;
  h?: string;
  w?: string;
  sizeH?: string;
  sizeW?: string;
  rate: number;
  discount: number;
  amount: number;
}

export interface ICreditNote extends Document {
  code: string;
  creditNoteNo: string;
  creditNoteDate: string;
  againstInvoiceNo: string;
  againstInvoiceDate: string;
  adjustmentType: string;
  reasonForIssuing: string;
  placeOfSupply: string;
  stateCode: string;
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
  items: ICreditNoteItem[];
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
    accountName: string;
    accountNo: string;
    ifsc: string;
    branch: string;
  };
  conditions: string[];
  paymentTerms: string[];
  signatures: unknown[];
  registeredAddress: string;
  footerNote: string;
  status: 'Draft' | 'Issued' | 'Adjusted' | 'Cancelled';
  createdBy: string;
}

const noteItemSchema = new Schema<ICreditNoteItem>(
  {
    sNo: { type: Number, default: 1 },
    description: { type: String, required: true, trim: true },
    subDescription: { type: String, default: '', trim: true },
    hsn: { type: String, default: '', trim: true },
    qty: { type: Number, default: 1 },
    unit: { type: String, default: 'Nos', trim: true },
    h: { type: String, default: '', trim: true },
    w: { type: String, default: '', trim: true },
    sizeH: { type: String, default: '', trim: true },
    sizeW: { type: String, default: '', trim: true },
    rate: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
  },
  { _id: true },
);

const creditNoteSchema = new Schema<ICreditNote>(
  {
    code: { type: String, unique: true, sparse: true, trim: true },
    creditNoteNo: { type: String, unique: true, sparse: true, trim: true },
    creditNoteDate: { type: String, default: '', trim: true },
    againstInvoiceNo: { type: String, default: '', trim: true },
    againstInvoiceDate: { type: String, default: '', trim: true },
    adjustmentType: { type: String, default: 'Against Invoice', trim: true },
    reasonForIssuing: { type: String, default: 'Rate Difference / Return of Goods', trim: true },
    placeOfSupply: { type: String, default: 'Uttar Pradesh (09)', trim: true },
    stateCode: { type: String, default: '09', trim: true },
    copyType: { type: String, default: 'ORIGINAL COPY', trim: true },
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
      stateCode: { type: String, default: '09', trim: true },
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
    items: [noteItemSchema],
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
      name: { type: String, default: 'Kotak Mahindra Bank', trim: true },
      accountName: { type: String, default: 'Namo Gange Wellness Pvt. Ltd.', trim: true },
      accountNo: { type: String, default: '6812013962', trim: true },
      ifsc: { type: String, default: 'KKBK0004584', trim: true },
      branch: { type: String, default: 'Preet Vihar Delhi', trim: true },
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
      enum: ['Draft', 'Issued', 'Adjusted', 'Cancelled'],
      default: 'Issued',
    },
    createdBy: { type: String, default: 'Admin', trim: true },
  },
  { timestamps: true },
);

export const CrmCreditNoteModel =
  mongoose.models.CrmCreditNote || mongoose.model<ICreditNote>('CrmCreditNote', creditNoteSchema);
