import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, createTestAdmin } from './helpers';

const RESOURCES = [
  {
    name: 'Tax Invoice',
    path: '/api/v1/crm/tax-invoices',
    numberField: 'invoiceNo',
    samplePayload: {
      buyer: { company: 'THE VASTRA HOUSE PVT. LTD.', name: 'Mr. Sradha Kapoor', gstin: '09ABCDE1234F1Z5' },
      items: [{ sNo: 1, description: 'EXHIBITION STALL CHARGES', hsn: '998596', qty: 1, unit: 'Nos', rate: 11000, amount: 11000 }],
      grandTotal: 12980,
    },
  },
  {
    name: 'Proforma Invoice',
    path: '/api/v1/crm/proforma-invoices',
    numberField: 'proformaNo',
    samplePayload: {
      buyer: { name: 'ASHA FOUNDATION', contactPerson: 'Divya K', gstin: 'BJBPK4696K' },
      items: [{ sNo: 1, description: 'EXHIBITION STALL CHARGES', hsn: '998596', qty: 1, unit: 'Nos', rate: 11000, amount: 11000 }],
      grandTotal: 12980,
    },
  },
  {
    name: 'Credit Note',
    path: '/api/v1/crm/credit-notes',
    numberField: 'creditNoteNo',
    samplePayload: {
      againstInvoiceNo: 'DHIPL/INV/26-27/001',
      buyer: { name: 'RASHTRIYA SWAYAMSEVAK SANGH', contactPerson: 'Mr. Manish Sirohi' },
      items: [{ sNo: 1, description: 'Rate Difference', hsn: '998596', qty: 1, unit: 'Sqm', rate: 5000, amount: 5000 }],
      grandTotal: 5900,
    },
  },
] as const;

describe('CRM Billing Endpoints (Tax Invoice, Proforma Invoice, Credit Note)', () => {
  let adminToken: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-billing-sa@ensis.in');
    adminToken = sa.token;
  });

  for (const resConfig of RESOURCES) {
    it(`supports full CRUD + next-code for ${resConfig.name}`, async () => {
      const nextRes = await request(app)
        .get(`${resConfig.path}/next-code`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(nextRes.status).toBe(200);
      expect(nextRes.body.success).toBe(true);
      expect(nextRes.body.data.code).toBeTruthy();
      expect(nextRes.body.data[resConfig.numberField]).toBeTruthy();

      const createRes = await request(app)
        .post(resConfig.path)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(resConfig.samplePayload);
      expect(createRes.status).toBe(201);
      expect(createRes.body.success).toBe(true);
      const id = createRes.body.data._id;
      expect(id).toBeTruthy();

      const listRes = await request(app).get(resConfig.path).set('Authorization', `Bearer ${adminToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.success).toBe(true);
      expect(listRes.body.total).toBeGreaterThanOrEqual(1);

      const getOneRes = await request(app)
        .get(`${resConfig.path}/${id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(getOneRes.status).toBe(200);
      expect(getOneRes.body.data._id).toBe(id);

      const updateRes = await request(app)
        .put(`${resConfig.path}/${id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ grandTotal: 99999 });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.grandTotal).toBe(99999);

      const deleteRes = await request(app)
        .delete(`${resConfig.path}/${id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body.success).toBe(true);

      const afterDeleteRes = await request(app)
        .get(`${resConfig.path}/${id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(afterDeleteRes.status).toBe(404);
    });
  }
});
