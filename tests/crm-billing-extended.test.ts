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
      numberField: 'challanNo',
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
        buyerName: 'TEST CLIENT',
        projectName: 'Test Project',
        items: [{ sNo: 1, description: 'Item 1', qty: 2, unit: 'Nos' }],
      },
    },
    {
      name: 'Production Order',
      path: '/api/v1/crm/production-orders',
      numberField: 'prodOrdNo',
      samplePayload: {
        buyerName: 'TEST CLIENT',
        jobOrderNo: 'JO-001',
        items: [{ sNo: 1, description: 'Production Item', qty: 1, unit: 'Nos' }],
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
        const list = Array.isArray(res.body.data) ? res.body.data : res.body.data?.items;
        expect(Array.isArray(list)).toBe(true);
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
      .post('/api/v1/crm/accounts/receipts')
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
      .post('/api/v1/crm/accounts/expenses')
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

  it('GET /api/v1/crm/accounts/receipts/:id returns the created receipt', async () => {
    const created = await request(app)
      .post('/api/v1/crm/accounts/receipts')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        id: 'RC-GET-TEST',
        dateTime: new Date().toISOString().slice(0, 16),
        client: 'Get By Id Client',
        amount: 2500,
        method: 'UPI',
        reference: 'GET-BY-ID',
      });
    expect([200, 201]).toContain(created.status);

    const res = await request(app)
      .get('/api/v1/crm/accounts/receipts/RC-GET-TEST')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe('RC-GET-TEST');
    expect(res.body.data.amount).toBe(2500);
  });

  it('GET /api/v1/crm/accounts/expenses/:id returns the created expense', async () => {
    const created = await request(app)
      .post('/api/v1/crm/accounts/expenses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        id: 'EXP-GET-TEST',
        date: new Date().toISOString().split('T')[0],
        description: 'Get by id expense',
        amount: 750,
        mode: 'Cash',
      });
    expect([200, 201]).toContain(created.status);

    const res = await request(app)
      .get('/api/v1/crm/accounts/expenses/EXP-GET-TEST')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe('EXP-GET-TEST');
    expect(res.body.data.amount).toBe(750);
  });

  it('GET /api/v1/crm/accounts/vendor-payments/:id returns the created payment', async () => {
    const created = await request(app)
      .post('/api/v1/crm/accounts/vendor-payments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        id: 'PAY-GET-TEST',
        date: new Date().toISOString().split('T')[0],
        vendor: 'Get By Id Vendor',
        amount: 1200,
        mode: 'Bank Transfer',
      });
    expect([200, 201]).toContain(created.status);

    const res = await request(app)
      .get('/api/v1/crm/accounts/vendor-payments/PAY-GET-TEST')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe('PAY-GET-TEST');
    expect(res.body.data.amount).toBe(1200);
  });

  it('GET /api/v1/crm/accounts/receipts/:id returns 404 for unknown id', async () => {
    const res = await request(app)
      .get('/api/v1/crm/accounts/receipts/NO-SUCH-RECEIPT')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
