import mongoose, { Document, Schema } from 'mongoose';

export interface IInventoryLocation {
  warehouse: string;
  rack: string;
  onHand: number;
  reserved: number;
  reservations: { ref: string; qty: number }[];
}

export interface ICrmInventoryItem extends Document {
  sku: string;
  name: string;
  category: string;
  unit: string;
  unitCost: number;
  primaryLocation: string;
  onHand: number;
  reserved: number;
  reorderAt: number;
  locations: IInventoryLocation[];
  isDeleted?: boolean;
}

const crmInventoryItemSchema = new Schema<ICrmInventoryItem>(
  {
    sku: { type: String, required: true, unique: true, index: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'General' },
    unit: { type: String, default: 'Nos.' },
    unitCost: { type: Number, default: 0 },
    primaryLocation: { type: String, default: 'WH-A' },
    onHand: { type: Number, default: 0 },
    reserved: { type: Number, default: 0 },
    reorderAt: { type: Number, default: 10 },
    locations: { type: [Schema.Types.Mixed], default: [] } as any,
    isDeleted: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const CrmInventoryItemModel =
  mongoose.models.CrmInventoryItem ||
  mongoose.model<ICrmInventoryItem>('CrmInventoryItem', crmInventoryItemSchema, 'crm_inventory_items');

export interface ICrmStockMovement extends Document {
  id: string;
  date: string;
  time: string;
  type: { label: string; tone: string };
  reference: string;
  item: string;
  sku: string;
  from: string;
  to: string;
  qty: string;
  qtyTone: string;
  reason: string;
  remarks: string;
  by: string;
  payload?: Record<string, any>;
}

const crmStockMovementSchema = new Schema<ICrmStockMovement>(
  {
    id: { type: String, required: true, unique: true, index: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    type: { type: Schema.Types.Mixed, required: true },
    reference: { type: String, required: true },
    item: { type: String, required: true },
    sku: { type: String, required: true, index: true },
    from: { type: String, default: '-' },
    to: { type: String, default: '-' },
    qty: { type: String, required: true },
    qtyTone: { type: String, default: 'info' },
    reason: { type: String, default: '' },
    remarks: { type: String, default: '' },
    by: { type: String, default: '' },
    payload: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const CrmStockMovementModel =
  mongoose.models.CrmStockMovement ||
  mongoose.model<ICrmStockMovement>('CrmStockMovement', crmStockMovementSchema, 'crm_stock_movements');
