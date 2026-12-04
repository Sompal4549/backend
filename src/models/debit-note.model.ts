import mongoose, { Schema, Document } from 'mongoose';

export interface IDebitNoteItem {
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

export interface IDebitNoteSignature {
  title: string;
  body: string;
  footer: string;
  isCompanySignature: boolean;
}

export interface IDebitNote extends Document {
  againstInvoiceId?: mongoose.Types.ObjectId | null;
  code: string;
  debitNoteNo: string;
  debitNoteDate: string;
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
  debitNoteDetails: {
    againstInvoiceNo: string;
    againstInvoiceDate: string;
    adjustmentType: string;
    debitNoteNo: string;
    debitNoteDate: string;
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
  items: IDebitNoteItem[];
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
  signatures: IDebitNoteSignature[];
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

const debitNoteItemSchema = new Schema<IDebitNoteItem>(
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

const debitNoteSignatureSchema = new Schema<IDebitNoteSignature>(
  {
    title: { type: String, default: '' },
    body: { type: String, default: '' },
    footer: { type: String, default: 'Authorized Signatory' },
    isCompanySignature: { type: Boolean, default: false },
  },
  { _id: false }
);

const debitNoteSchema = new Schema<IDebitNote>(
  {
    againstInvoiceId: { type: Schema.Types.ObjectId, ref: 'TaxInvoice', default: null },
    code: { type: String, unique: true, trim: true, index: true },
    debitNoteNo: { type: String, unique: true, trim: true, index: true },
    debitNoteDate: { type: String, default: '', trim: true },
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
    debitNoteDetails: {
      againstInvoiceNo: { type: String, default: '', trim: true },
      againstInvoiceDate: { type: String, default: '', trim: true },
      adjustmentType: { type: String, default: 'Against Invoice', trim: true },
      debitNoteNo: { type: String, default: '', trim: true },
      debitNoteDate: { type: String, default: '', trim: true },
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
    items: { type: [debitNoteItemSchema], default: [] },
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
    signatures: { type: [debitNoteSignatureSchema], default: [] },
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

debitNoteSchema.index({ createdAt: -1 });

const debitNoteSequenceSchema = new Schema(
  { _id: { type: String }, value: { type: Number, default: 0 } },
  { collection: 'crm_debit_note_sequences', versionKey: false }
);
const DebitNoteSequenceModel =
  mongoose.models.DebitNoteSequence || mongoose.model('DebitNoteSequence', debitNoteSequenceSchema);
let lastDebitNoteSequence = 0;

export async function allocateDebitNoteSequence(): Promise<number> {
  if (mongoose.connection.readyState !== 1) {
    lastDebitNoteSequence += 1;
    return lastDebitNoteSequence;
  }

  const existingNotes = await DebitNoteModel.aggregate([
    {
      $project: {
        sequence: {
          $convert: {
            input: { $arrayElemAt: [{ $split: [{ $ifNull: ['$debitNoteNo', ''] }, '/'] }, -1] },
            to: 'int',
            onError: 0,
            onNull: 0,
          },
        },
      },
    },
    { $group: { _id: null, maxSequence: { $max: '$sequence' } } },
  ]);
  const minimumSequence = Number(existingNotes[0]?.maxSequence || 0);
  if (minimumSequence > 0) {
    await DebitNoteSequenceModel.updateOne({ _id: 'debit-note' }, { $max: { value: minimumSequence } }, { upsert: true });
  }

  const counter = await DebitNoteSequenceModel.findOneAndUpdate(
    { _id: 'debit-note' },
    { $inc: { value: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).lean<{ _id: string; value: number } | null>();
  const sequence = Math.max(Number(counter?.value || 0), lastDebitNoteSequence + 1);
  if (sequence > Number(counter?.value || 0)) {
    await DebitNoteSequenceModel.updateOne({ _id: 'debit-note' }, { $max: { value: sequence } });
  }
  lastDebitNoteSequence = sequence;
  return sequence;
}

debitNoteSchema.pre('save', async function (next) {
  if (!this.code || !this.debitNoteNo) {
    const year = new Date().getFullYear();
    const shortYear = String(new Date().getFullYear()).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1).padStart(2, '0');
    const noteSequence = this.debitNoteNo?.match(/\/(\d+)$/)?.[1];
    const nextSequence = noteSequence ? Number(noteSequence) : await allocateDebitNoteSequence();
    if (!this.code) this.code = `DN-${year}-${String(nextSequence).padStart(4, '0')}`;
    if (!this.debitNoteNo) {
      this.debitNoteNo =
        this.debitNoteDetails?.debitNoteNo ||
        `NGW/DN/${shortYear}-${nextShortYear}/${String(nextSequence).padStart(3, '0')}`;
    }
  }
  next();
});

export const DebitNoteModel =
  mongoose.models.DebitNote || mongoose.model<IDebitNote>('DebitNote', debitNoteSchema);

export default DebitNoteModel;

