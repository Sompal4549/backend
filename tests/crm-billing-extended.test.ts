import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, createTestAdmin } from './helpers';

describe('CRM Extended Billing Endpoints (Delivery Challans, Job Orders, Production Orders, Debit Notes)', () => {
  let adminToken: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-billing-ext-test@ensis.in');
    adminToken = sa.token;
  });

  const resources = [
    {
      name: 'Delivery Challan',
      path: '/api/v1/crm/delivery-challans',
      numberField: 'deliveryChallanNo',
      samplePayload: {
        buyer: { name: 'TEST CLIENT PVT LTD', contactPerson: 'John Doe', gstin: '09ABCDE1234F1Z5' },
        items: [{ sNo: 1, description: 'EXHIBITION STALL', hsn: '998596', qty: 1, unit: 'Nos', rate: 11000, amount: 11000 }],
        grandTotal: 12980,
      },
    },
    {
      name: 'Job Order',
      path: '/api/v1/crm/job-orders',
      numberField: 'jobOrderNo',
      samplePayload: {
        client: 'TEST CLIENT',
        salesOrder: 'SO-001',
        product: 'Test Product',
        items: [{ sNo: 1, name: 'Item 1', qty: 2, unit: 'Nos', rate: 5000 }],
        grandTotal: 11800,
      },
    },
    {
      name: 'Production Order',
      path: '/api/v1/crm/production-orders',
      numberField: 'productionOrderNo',
      samplePayload: {
        jobOrder: 'JO-001',
        client: 'TEST CLIENT',
        items: [{ sNo: 1, name: 'Production Item', qty: 1, unit: 'Nos', rate: 10000 }],
        grandTotal: 11800,
      },
    },
    {
      name: 'Debit Note',
      path: '/api/v1/crm/debit-notes',
      numberField: 'debitNoteNo',
      samplePayload: {
        againstInvoiceNo: 'NGW/INV/26-27/001',
        buyer: { name: 'TEST BUYER', contactPerson: 'Jane', gstin: '09AAAAA0000A1Z5' },
        items: [{ sNo: 1, description: 'Rate Difference', hsn: '998596', qty: 1, unit: 'Sqm', rate: 5000, amount: 5000 }],
        grandTotal: 5900,
      },
    },
  ] as const;

  for (const resConfig of resources) {
    describe(`${resConfig.name} Endpoints`, () => {
      it(`GET ${resConfig.path}/next-code returns next code`, async () => {
        const res = await request(app)
          .get(`${resConfig.path}/next-code`)
          .set('Authorization', `Bearer ${adminToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.code).toBeTruthy();
        expect(res.body.data[resConfig.numberField]).toBeTruthy();
      });

      it(`POST ${resConfig.path} creates document`, async () => {
        const res = await request(app)
          .post(resConfig.path)
          .set('Authorization', `Bearer ${adminToken}`)
          .send(resConfig.samplePayload);
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data[resConfig.numberField]).toBeTruthy();
      });

      it(`GET ${resConfig.path} lists documents`, async () => {
        const res = await request(app)
          .get(resConfig.path)
          .set('Authorization', `Bearer ${adminToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
      });
    });
  }
});

describe('CRM Accounts POST Endpoints', () => {
  let adminToken: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-accounts-post-test@ensis.in');
    adminToken = sa.token;
  });

  it('POST /api/v1/crm/accounts/receipts creates receipt', async () => {
    const res = await request(app)
      .post('/api/v1/crm/accounts/receipt')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        voucher: 'RCV-001',
        date: new Date().toISOString().split('T')[0],
        client: 'Test Client',
        amount: 10000,
        mode: 'NEFT',
        reference: 'REF-001',
      });
    expect([200, 201]).toContain(res.status);
    expect(res.body.success).toBe(true);
  });

  it('POST /api/v1/crm/accounts/expenses creates expense', async () => {
    const res = await request(app)
      .post('/api/v1/crm/accounts/expense')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        voucher: 'EXP-001',
        date: new Date().toISOString().split('T')[0],
        vendor: 'Test Vendor',
        amount: 5000,
        mode: 'Cash',
        category: 'Office Supplies',
      });
    expect([200, 201]).toContain(res.status);
    expect(res.body.success).toBe(true);
  });
});
