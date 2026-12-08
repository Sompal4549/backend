import mongoose, { Document, Schema } from "mongoose";
import { publishSchema, seoSchema } from "../shared/pageMeta.schema";

/**
 * Website inner pages (About Us, Services, International, Pre-Booking, Service Areas, Resources,
 * Contact Us) plus the site-wide header / footer details: one document per page, keyed by the
 * page key from modules/sitePages/sitePages.registry.ts.
 *
 * Unlike Home2Page, `sections` is not typed here: every page has its own section list, and each
 * section's shape is enforced by the Zod schema built from its page definition on every write
 * (see sitePages.fields.ts), so nothing unvalidated is ever stored.
 */
export interface ISitePage extends Document {
  key: string;
  sections: Record<string, Record<string, any>>;
  seo: Record<string, any>;
  publish: Record<string, any>;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const sitePageSchema = new Schema<ISitePage>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    sections: { type: Schema.Types.Mixed, default: () => ({}) },
    seo: { type: seoSchema, default: () => ({}) },
    publish: { type: publishSchema, default: () => ({}) },
    updatedBy: { type: String, trim: true },
  },
  { timestamps: true, minimize: false }
);

export const SitePage = mongoose.model<ISitePage>("SitePage", sitePageSchema);
