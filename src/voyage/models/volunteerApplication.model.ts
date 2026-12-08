import { Document, model, Schema } from "mongoose";

export interface IVolunteerPrivateFile {
  storage: "cloudinary" | "local";
  id: string;
  resourceType: "image" | "raw";
  mimeType: string;
  bytes: number;
}

export interface IVolunteerIdProofScan {
  scanned: boolean;
  documentType?: "aadhaar" | "pan" | "voter_id" | "driving_license" | "passport" | "other" | "unknown";
  idNumber?: string;
  displayNumber?: string;
  isValidFormat?: boolean;
  confidence?: "high" | "medium" | "low" | "none";
  hint?: string;
  scannedAt?: string;
  source?: "ai" | "ocr";
}

export interface IVolunteerApplication extends Document {
  code: string;
  name: string;
  phone: string;
  email: string;
  passwordHash: string;
  city: string;
  skills: string[];
  dateOfBirth?: Date;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  state?: string;
  pincode?: string;
  motivation?: string;
  experience?: string;
  schedulePreference?: string;
  preferredRole?: string;
  whatsappPhone?: string;
  occupation?: string;
  organisation?: string;
  volunteerAreas: string[];
  availabilityDays: string[];
  preferredTimes: string[];
  emergencyOnCall?: boolean;
  canParticipateFieldCases?: boolean;
  ownVehicle?: boolean;
  languagesKnown?: string;
  hoursPerWeek?: string;
  volunteeredBefore?: boolean;
  previousOrganisationRole?: string;
  emergencyContact?: {
    name?: string;
    relationship?: string;
    phone?: string;
  };
  idProofType?: string;
  idProofNumber?: string;
  idProofScan?: IVolunteerIdProofScan;
  declarationAccepted: boolean;
  photograph: IVolunteerPrivateFile;
  idProof: IVolunteerPrivateFile;
  status: "pending" | "contacted" | "approved" | "rejected";
  verified?: boolean;
  assignedRole?: string;
  assignedArea?: string;
  joiningDate?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const privateFileSchema = new Schema<IVolunteerPrivateFile>(
  {
    storage: { type: String, enum: ["cloudinary", "local"], required: true },
    id: { type: String, required: true },
    resourceType: { type: String, enum: ["image", "raw"], required: true },
    mimeType: { type: String, required: true },
    bytes: { type: Number, required: true },
  },
  { _id: false }
);

const volunteerApplicationSchema = new Schema<IVolunteerApplication>(
  {
    code: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, unique: true, trim: true, index: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    city: { type: String, required: true, trim: true, maxlength: 120 },
    skills: { type: [String], default: [] },
    dateOfBirth: { type: Date },
    gender: { type: String, trim: true },
    bloodGroup: { type: String, trim: true },
    address: { type: String, trim: true },
    state: { type: String, trim: true },
    pincode: { type: String, trim: true },
    motivation: { type: String, trim: true },
    experience: { type: String, trim: true },
    schedulePreference: { type: String, trim: true },
    preferredRole: { type: String, trim: true },
    whatsappPhone: { type: String, trim: true },
    occupation: { type: String, trim: true },
    organisation: { type: String, trim: true },
    volunteerAreas: { type: [String], default: [] },
    availabilityDays: { type: [String], default: [] },
    preferredTimes: { type: [String], default: [] },
    emergencyOnCall: { type: Boolean },
    canParticipateFieldCases: { type: Boolean },
    ownVehicle: { type: Boolean },
    languagesKnown: { type: String, trim: true },
    hoursPerWeek: { type: String, trim: true },
    volunteeredBefore: { type: Boolean },
    previousOrganisationRole: { type: String, trim: true },
    emergencyContact: {
      name: { type: String, trim: true },
      relationship: { type: String, trim: true },
      phone: { type: String, trim: true },
    },
    idProofType: { type: String, trim: true },
    idProofNumber: { type: String, trim: true, select: false },
    idProofScan: {
      scanned: { type: Boolean },
      documentType: {
        type: String,
        enum: ["aadhaar", "pan", "voter_id", "driving_license", "passport", "other", "unknown"],
      },
      idNumber: { type: String, trim: true },
      displayNumber: { type: String, trim: true },
      isValidFormat: { type: Boolean },
      confidence: { type: String, enum: ["high", "medium", "low", "none"] },
      hint: { type: String, trim: true },
      scannedAt: { type: String },
      source: { type: String, enum: ["ai", "ocr"] },
    },
    declarationAccepted: { type: Boolean, required: true },
    photograph: { type: privateFileSchema, required: true, select: false },
    idProof: { type: privateFileSchema, required: true, select: false },
    status: {
      type: String,
      enum: ["pending", "contacted", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    verified: { type: Boolean, default: false },
    assignedRole: { type: String, trim: true },
    assignedArea: { type: String, trim: true },
    joiningDate: { type: Date },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

export const VolunteerApplication = model<IVolunteerApplication>(
  "VolunteerApplication",
  volunteerApplicationSchema
);
