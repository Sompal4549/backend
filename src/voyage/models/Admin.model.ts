import { Schema, model, models, type Model, type Query } from "mongoose";

/**
 * Bridge to Ensis: the Moksha Voyage chatbot reads the team (name, email, phone, active) from its Admin model.
 * In Ensis the team are the users with the admin or superadmin role, in the "users" collection, so this is a
 * read-only view of them. Ensis users have no isActive flag: { isActive: true } means "not switched off".
 */
export interface IAdmin {
  _id: unknown;
  name: string;
  email: string;
  phone?: string;
  role: string;
  isActive?: boolean;
}

const AdminViewSchema = new Schema<IAdmin>(
  {
    name: String,
    email: String,
    phone: String,
    role: String,
    isActive: Boolean,
  },
  { collection: "users", strict: false, timestamps: false }
);

const ADMIN_ROLES = ["admin", "superadmin"];

function scopeToAdmins(this: Query<unknown, unknown>) {
  const q = { ...(this.getQuery() as Record<string, unknown>) };
  if (q.isActive === true) q.isActive = { $ne: false };
  if (!q.role) q.role = { $in: ADMIN_ROLES };
  this.setQuery(q);
}

AdminViewSchema.pre(["find", "findOne", "countDocuments"], scopeToAdmins);

export const Admin: Model<IAdmin> = (models.VoyageAdmin as Model<IAdmin>) || model<IAdmin>("VoyageAdmin", AdminViewSchema);
