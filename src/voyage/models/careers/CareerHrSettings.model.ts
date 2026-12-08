import mongoose, { Schema } from "mongoose";

/**
 * Admin Career Settings → HR & Workflow. Recipients are the people an application can be
 * forwarded to; `type` decides whether they get the forward email as To, CC or BCC.
 */
export const RECIPIENT_TYPES = ["to", "cc", "bcc"] as const;
export type RecipientType = (typeof RECIPIENT_TYPES)[number];

// No built-in recipients: the HR team is added in Career Settings → HR & Workflow. Until then new-application emails
// go to CONTACT_ADMIN_EMAIL (see hrRecipients in services/email.service.ts).
export const DEFAULT_HR_RECIPIENTS: { name: string; designation: string; email: string; type: string; active: boolean }[] = [];

const recipientSchema = new Schema(
  {
    name: { type: String, default: "" },
    designation: { type: String, default: "" },
    email: { type: String, required: true, trim: true, lowercase: true },
    type: { type: String, enum: RECIPIENT_TYPES, default: "to" },
    active: { type: Boolean, default: true },
  },
  { _id: true }
);

const careerHrSettingsSchema = new Schema(
  {
    key: { type: String, default: "default", unique: true },
    recipients: { type: [recipientSchema], default: () => DEFAULT_HR_RECIPIENTS },
    manualForward: { type: Boolean, default: true },
    notifyHr: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.CareerHrSettings || mongoose.model("CareerHrSettings", careerHrSettingsSchema);
