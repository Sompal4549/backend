import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICreditNoteItem {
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
}

export interface ICreditNoteSignature {
  title: string;
  body: string;
  footer: string;
  isCompanySignature: boolean;
}

export interface ICreditNote extends Document {
  againstInvoiceId?: Types.ObjectId | null;
  code: string;
  creditNoteNo: string;
  creditNoteDate: string;
  againstInvoiceNo: string;
  againstInvoiceDate: string;
  adjustmentType: string;
  originalInvoiceNo: string;
  originalInvoiceDate: string;
  placeOfSupply: string;
  stateCode: string;
  reasonHeading: string;
  reasonDetails: string;
  copyType: string;
  seller: {
    name: string;
    address: string;
    mobile: string;
    gstin: string;
    email?: string;
    website?: string;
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
  creditNoteDetails: {
    againstInvoiceNo: string;
    againstInvoiceDate: string;
    adjustmentType: string;
    creditNoteNo: string;
    creditNoteDate: string;
    originalInvoiceNo: string;
    originalInvoiceDate: string;
    placeOfSupply: string;
    reasonHeading: string;
    reasonDetails: string;
    copyType: string;
  };
  shipmentDetails: {
    groupHeader: string;
    contactPerson: string;
    contactNo: string;
    email: string;
    gstin: string;
  };
  items: ICreditNoteItem[];
  totalTaxableValue: number;
  cgstRate: number;
  cgstAmount: number;
  sgstRate: number;
  sgstAmount: number;
  igstRate: number;
  igstAmount: number;
  grandTotalGst: number;
  tdsImpact: number;
  grandTotal: number;
  netAdjustmentAmount: number;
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
  contactBar: {
    phone: string;
    email: string;
    website: string;
  };
  signatures: ICreditNoteSignature[];
  registeredAddress: string;
  footerNote: string;
  companySignatureUrl?: string | null;
  clientSignatureUrl?: string | null;
  status: 'Draft' | 'Issued' | 'Adjusted' | 'Cancelled';
  createdBy: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const creditNoteItemSchema = new Schema<ICreditNoteItem>(
  {
    sNo: { type: Number, default: 1 },
    description: { type: String, required: true, trim: true },
    subDescription: { type: String, default: '', trim: true },
    hsn: { type: String, default: '998596', trim: true },
    qty: { type: Number, default: 1 },
    unit: { type: String, default: 'Sqm', trim: true },
    sizeH: { type: String, default: '', trim: true },
    sizeW: { type: String, default: '', trim: true },
    rate: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    amount: { type: Number, default: 0 },
  },
  { _id: false }
);

const creditNoteSignatureSchema = new Schema<ICreditNoteSignature>(
  {
    title: { type: String, default: '' },
    body: { type: String, default: '' },
    footer: { type: String, default: 'Authorized Signatory' },
    isCompanySignature: { type: Boolean, default: false },
  },
  { _id: false }
);

const creditNoteSchema = new Schema<ICreditNote>(
  {
    againstInvoiceId: { type: Schema.Types.ObjectId, ref: 'TaxInvoice', default: null },
    code: { type: String, unique: true, trim: true, index: true },
    creditNoteNo: { type: String, unique: true, trim: true, index: true },
    creditNoteDate: { type: String, default: '', trim: true },
    againstInvoiceNo: { type: String, default: '', trim: true },
    againstInvoiceDate: { type: String, default: '', trim: true },
    adjustmentType: { type: String, default: 'Against Invoice', trim: true },
    originalInvoiceNo: { type: String, default: '', trim: true },
    originalInvoiceDate: { type: String, default: '', trim: true },
    placeOfSupply: { type: String, default: 'Delhi (07)', trim: true },
    stateCode: { type: String, default: '07', trim: true },
    reasonHeading: { type: String, default: 'Rate Difference', trim: true },
    reasonDetails: { type: String, default: '', trim: true },
    copyType: { type: String, default: 'ORIGINAL COPY', trim: true },
    seller: {
      name: { type: String, default: 'Design House India Pvt. Ltd.', trim: true },
      address: { type: String, default: '', trim: true },
      mobile: { type: String, default: '9810247319', trim: true },
      gstin: { type: String, default: '09AAECD0317J1ZU', trim: true },
      email: { type: String, default: 'info@namogangewellness.com', trim: true },
      website: { type: String, default: 'www.namogangewellness.com', trim: true },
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
    creditNoteDetails: {
      againstInvoiceNo: { type: String, default: '', trim: true },
      againstInvoiceDate: { type: String, default: '', trim: true },
      adjustmentType: { type: String, default: 'Against Invoice', trim: true },
      creditNoteNo: { type: String, default: '', trim: true },
      creditNoteDate: { type: String, default: '', trim: true },
      originalInvoiceNo: { type: String, default: '', trim: true },
      originalInvoiceDate: { type: String, default: '', trim: true },
      placeOfSupply: { type: String, default: 'Delhi (07)', trim: true },
      reasonHeading: { type: String, default: 'Rate Difference', trim: true },
      reasonDetails: { type: String, default: '', trim: true },
      copyType: { type: String, default: 'ORIGINAL COPY', trim: true },
    },
    shipmentDetails: {
      groupHeader: { type: String, default: '', trim: true },
      contactPerson: { type: String, default: '', trim: true },
      contactNo: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true },
      gstin: { type: String, default: '', trim: true },
    },
    items: { type: [creditNoteItemSchema], default: [] },
    totalTaxableValue: { type: Number, default: 0 },
    cgstRate: { type: Number, default: 9 },
    cgstAmount: { type: Number, default: 0 },
    sgstRate: { type: Number, default: 9 },
    sgstAmount: { type: Number, default: 0 },
    igstRate: { type: Number, default: 0 },
    igstAmount: { type: Number, default: 0 },
    grandTotalGst: { type: Number, default: 0 },
    tdsImpact: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    netAdjustmentAmount: { type: Number, default: 0 },
    amountInWords: { type: String, default: '', trim: true },
    conditions: { type: [String], default: [] },
    paymentTerms: { type: [String], default: [] },
    bankDetails: {
      title: { type: String, default: 'NGWPL BANK DETAILS', trim: true },
      name: { type: String, default: 'Kotak Mahindra Bank', trim: true },
      accountName: { type: String, default: 'Namo Gange Wellness Pvt. Ltd.', trim: true },
      accountNo: { type: String, default: '6812013962', trim: true },
      ifsc: { type: String, default: 'KKBK0004584', trim: true },
      branch: { type: String, default: 'Jagriti Enclave Delhi', trim: true },
    },
    contactBar: {
      phone: { type: String, default: '+91 96549 00525', trim: true },
      email: { type: String, default: 'info@namogangewellness.com', trim: true },
      website: { type: String, default: 'www.namogangewellness.com', trim: true },
    },
    signatures: { type: [creditNoteSignatureSchema], default: [] },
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
    companySignatureUrl: { type: String, default: null },
    clientSignatureUrl: { type: String, default: null },
    status: {
      type: String,
      enum: ['Draft', 'Issued', 'Adjusted', 'Cancelled'],
      default: 'Issued',
    },
    createdBy: { type: String, default: 'Admin', trim: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

creditNoteSchema.index({ createdAt: -1 });

creditNoteSchema.pre('save', async function (next) {
  if (!this.code) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('CreditNote').countDocuments();
    const sequence = String(count + 1).padStart(4, '0');
    this.code = `CRN-${year}-${sequence}`;
  }
  if (!this.creditNoteNo) {
    const shortYear = String(new Date().getFullYear()).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1).padStart(2, '0');
    const count = await mongoose.model('CreditNote').countDocuments();
    const sequence = String(count + 1).padStart(3, '0');
    this.creditNoteNo = this.creditNoteDetails?.creditNoteNo || `NGW/CRD/${shortYear}-${nextShortYear}/${sequence}`;
  }
  next();
});

export const CreditNoteModel =
  mongoose.models.CreditNote || mongoose.model<ICreditNote>('CreditNote', creditNoteSchema);

export default CreditNoteModel;
