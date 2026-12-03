import { Router } from 'express';
import { CrmInventoryItemModel, CrmStockMovementModel } from '../../../models/crm/crm-inventory.model';
import { CrmPurchaseDocModel } from '../../../models/crm/crm-purchase-doc.model';
import { successResponse } from '../../../utils/api-response';
import { inPeriod, readQuery } from '../crm-filters';
import { ensureInventorySeeded, ensurePurchaseSeeded } from '../crm-operations.service';

export const crmInventoryRouter = Router();

const lowStockPill = { label: 'Low stock', tone: 'accent', icon: 'alert' };
const inStockPill = { label: 'In stock', tone: 'success', icon: 'check' };

function formatShortLakhs(value: number) {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

crmInventoryRouter.get('/overview', async (req, res) => {
  await ensureInventorySeeded();
  await ensurePurchaseSeeded();

  const itemDocs = await CrmInventoryItemModel.find({ isDeleted: { $ne: true } }).lean();
  const movementDocs = await CrmStockMovementModel.find().sort({ createdAt: -1 }).lean();
  const poDocs = await CrmPurchaseDocModel.find({ kind: 'order', isDeleted: { $ne: true } }).sort({ createdAt: -1 }).lean();

  const items = itemDocs.map((i: any) => {
    const onHand = Number(i.onHand || 0);
    const reserved = Number(i.reserved || 0);
    const available = Math.max(0, onHand - reserved);
    const isLow = available <= Number(i.reorderAt || 0);
    return {
      name: i.name,
      sku: i.sku,
      category: i.category || 'General',
      location: i.primaryLocation || 'WH-A',
      onHand,
      reserved,
      available,
      reorderAt: Number(i.reorderAt || 0),
      status: isLow ? lowStockPill : inStockPill,
    };
  });

  const stockValueNum = itemDocs.reduce((s: number, i: any) => s + Number(i.onHand || 0) * Number(i.unitCost || 0), 0);
  const reservedValueNum = itemDocs.reduce((s: number, i: any) => s + Number(i.reserved || 0) * Number(i.unitCost || 0), 0);

  const q = readQuery(req, 'period');
  const movements = movementDocs.filter((m: any) => inPeriod(m.date, q.period));
  const receiptsRaw = poDocs.slice(0, 5).map((po: any) => ({
    poId: po.id,
    item: po.payload?.lines?.[0]?.name || 'Material supply',
    expected: po.dueDate || po.date || '',
    qty: po.payload?.lines?.[0]?.qty || 0,
    status: { label: po.status || 'On schedule', tone: po.statusTone || 'info' },
  }));
  const receipts = receiptsRaw.filter((r) => inPeriod(r.expected, q.period));

  successResponse(
    res,
    {
      kpis: {
        activeSkus: items.length,
        lowStock: items.filter((i) => i.status === lowStockPill).length,
        reservedValue: formatShortLakhs(reservedValueNum),
        stockValue: formatShortLakhs(stockValueNum),
      },
      items,
      readiness: [
        {
          jobId: 'JB-0086',
          item: 'Steam chamber',
          quantity: '1 set',
          status:
            items.some((i) => i.status === lowStockPill)
              ? { label: `${items.filter((i) => i.status === lowStockPill).length} shortage`, tone: 'danger', icon: 'warning' }
              : { label: 'Ready', tone: 'success', icon: 'check' },
        },
        { jobId: 'JB-0087', item: 'Therapy tables', quantity: '2 sets', status: { label: 'Ready', tone: 'success', icon: 'check' } },
      ],
      receipts,
      movements,
    },
    'Inventory overview retrieved'
  );
});

crmInventoryRouter.get('/snapshot', async (_req, res) => {
  await ensureInventorySeeded();
  const items = await CrmInventoryItemModel.find({ isDeleted: { $ne: true } }).lean();
  const total = items.reduce((s: number, i: any) => s + Number(i.onHand || 0) * Number(i.unitCost || 0), 0);
  successResponse(
    res,
    {
      warehouse: 'WH-A Ghaziabad',
      updatedAt: new Date().toISOString(),
      totalValuation: `₹${total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      items: items.map((i: any) => ({
        sku: i.sku,
        name: i.name,
        inStock: i.onHand,
        reorderLevel: i.reorderAt,
        unit: i.unit,
        rate: i.unitCost,
      })),
    },
    'Stock snapshot retrieved'
  );
});

export default crmInventoryRouter;
