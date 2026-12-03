import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, createTestAdmin } from './helpers';

describe('CRM Credit Notes & Estimates API', () => {
  let adminToken: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('cn-est-sa@ensis.in');
    adminToken = sa.token;
  });

  it('lists default Credit Note matching NGW/CRD/26-27/008 and supports CRUD', async () => {
    const listRes = await request(app).get('/api/v1/crm/credit-notes').set('Authorization', `Bearer ${adminToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.success).toBe(true);
    expect(listRes.body.data.items.length).toBeGreaterThanOrEqual(1);
    expect(listRes.body.data.items[0].creditNoteDetails.creditNoteNo).toBe('NGW/CRD/26-27/008');

    const nextRes = await request(app)
      .get('/api/v1/crm/credit-notes/next-code')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(nextRes.status).toBe(200);
    expect(nextRes.body.data.code).toMatch(/^CRN-\d{4}-\d{4}$/);

    const createRes = await request(app)
      .post('/api/v1/crm/credit-notes')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        buyer: { name: 'TEST BUYER ORG', address: 'Delhi', contactPerson: 'Ravi', email: 'ravi@test.in', mobile: '9999999999', gstin: '07AAAAA0000A1Z5' },
        creditNoteDetails: {
          againstInvoiceNo: 'NGW/INV/26-27/099',
          againstInvoiceDate: '12 Jul 2026',
          adjustmentType: 'Against Invoice',
          creditNoteNo: 'NGW/CRD/26-27/099',
          creditNoteDate: '15 Jul 2026',
          originalInvoiceNo: 'NGW/INV/26-27/099',
          originalInvoiceDate: '12 Jul 2026',
          placeOfSupply: 'Delhi (07)',
          reasonHeading: 'Rate Difference',
          reasonDetails: 'Adjusted per approval.',
          copyType: 'ORIGINAL COPY',
        },
        items: [{ sNo: 1, description: 'Stall Adjustment', hsn: '998596', qty: 1, unit: 'Sqm', sizeH: '3m', sizeW: '3m', rate: 10000, discount: 0, amount: 10000 }],
      });

    expect(createRes.status).toBe(201);
    const createdId = createRes.body.data._id;
    expect(createdId).toBeTruthy();

    const getRes = await request(app)
      .get(`/api/v1/crm/credit-notes/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.creditNoteNo).toBe('NGW/CRD/26-27/099');

    const updateRes = await request(app)
      .put(`/api/v1/crm/credit-notes/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        creditNoteDetails: {
          ...createRes.body.data.creditNoteDetails,
          reasonHeading: 'Updated Reason',
        },
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.reasonHeading).toBe('Updated Reason');

    const delRes = await request(app)
      .delete(`/api/v1/crm/credit-notes/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
  });

  it('lists default Estimate matching DHIPL/EST/26-27/063 and supports CRUD', async () => {
    const listRes = await request(app).get('/api/v1/crm/estimates').set('Authorization', `Bearer ${adminToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.success).toBe(true);
    expect(listRes.body.data.items.length).toBeGreaterThanOrEqual(1);
    expect(listRes.body.data.items[0].estimateDetails.estimateNo).toBe('DHIPL/EST/26-27/063');

    const nextRes = await request(app)
      .get('/api/v1/crm/estimates/next-code')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(nextRes.status).toBe(200);
    expect(nextRes.body.data.code).toMatch(/^EST-\d{4}-\d{4}$/);

    const createRes = await request(app)
      .post('/api/v1/crm/estimates')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        buyer: { name: 'TEST CLIENT', address: 'New Delhi', contactPerson: 'Asha', email: 'asha@test.in', mobile: '9888888888', gstin: '07BBBBB0000B1Z5' },
        estimateDetails: {
          estimateNo: 'DHIPL/EST/26-27/099',
          estimateDate: '10 Aug 2026',
          typeOfSupply: 'INTERSTATE',
          supplyDate: '20 Aug 2026',
          createdDate: '10 Aug 2026',
          createdTime: '10:00 am',
          createdBy: 'Admin',
          placeOfSupply: 'Delhi',
          stateCode: '07',
          contactNo: '9888888888',
          stateOfSupply: 'Delhi',
          reverseCharge: 'No',
          copyType: 'ORIGINAL ESTIMATE',
        },
        items: [{ sNo: 1, description: 'EXHIBITION STALL CHARGES', hsn: '998596', qty: 1, unit: 'Nos', sizeH: '5', sizeW: '2', rate: 50000, discount: 0, amount: 50000 }],
      });

    expect(createRes.status).toBe(201);
    const createdId = createRes.body.data._id;
    expect(createdId).toBeTruthy();

    const getRes = await request(app)
      .get(`/api/v1/crm/estimates/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.estimateNo).toBe('DHIPL/EST/26-27/099');

    const updateRes = await request(app)
      .put(`/api/v1/crm/estimates/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Sent' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.status).toBe('Sent');

    const delRes = await request(app)
      .delete(`/api/v1/crm/estimates/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
  });
});
