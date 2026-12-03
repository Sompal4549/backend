import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, createTestAdmin } from './helpers';

describe('CRM Service Endpoints', () => {
  let adminToken: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-service-test@ensis.in');
    adminToken = sa.token;
  });

  it('GET /api/v1/crm/service/overview returns service overview', async () => {
    const res = await request(app).get('/api/v1/crm/service/overview').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('kpis');
    expect(res.body.data).toHaveProperty('tickets');
    expect(res.body.data).toHaveProperty('visits');
  });

  it('GET /api/v1/crm/service/tickets/new returns draft ticket', async () => {
    const res = await request(app).get('/api/v1/crm/service/tickets/new').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toMatch(/^SR-/);
  });

  it('GET /api/v1/crm/service/tickets/:id returns ticket detail', async () => {
    const res = await request(app).get('/api/v1/crm/service/tickets/SR-0046').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe('SR-0046');
  });

  it('GET /api/v1/crm/service/tickets/:id/closure returns closure details', async () => {
    const res = await request(app).get('/api/v1/crm/service/tickets/SR-0046/closure').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.ticketId).toBe('SR-0046');
  });
});

describe('CRM Team Endpoints', () => {
  let adminToken: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-team-test@ensis.in');
    adminToken = sa.token;
  });

  it('GET /api/v1/crm/team/overview returns team overview', async () => {
    const res = await request(app).get('/api/v1/crm/team/overview').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('members');
    expect(res.body.data).toHaveProperty('officeRequests');
    expect(res.body.data).toHaveProperty('pendingDecisions');
  });

  it('GET /api/v1/crm/team/members/:id returns member detail', async () => {
    const res = await request(app).get('/api/v1/crm/team/members/ST-1003').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Amit Kumar');
  });

  it('GET /api/v1/crm/team/attendance returns attendance', async () => {
    const res = await request(app).get('/api/v1/crm/team/attendance').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('rows');
    expect(res.body.data).toHaveProperty('summary');
  });

  it('GET /api/v1/crm/team/leave-requests/:id returns leave request', async () => {
    const res = await request(app).get('/api/v1/crm/team/leave-requests/LR-1003').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe('LR-1003');
  });

  it('GET /api/v1/crm/team/leave-requests returns a list', async () => {
    const res = await request(app).get('/api/v1/crm/team/leave-requests').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.items)).toBe(true);
    expect(res.body.data.items.length).toBeGreaterThan(0);
    expect(typeof res.body.data.total).toBe('number');
  });

  it('POST /api/v1/crm/team/leave-requests validates required fields', async () => {
    const res = await request(app)
      .post('/api/v1/crm/team/leave-requests')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ category: 'Casual Leave', reason: 'ok', startDate: 'bad-date' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/crm/team/leave-requests rejects end date before start date', async () => {
    const res = await request(app)
      .post('/api/v1/crm/team/leave-requests')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ startDate: '2026-12-10', endDate: '2026-12-01', category: 'Casual Leave', reason: 'Family work' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/crm/team/leave-requests creates a pending request', async () => {
    const res = await request(app)
      .post('/api/v1/crm/team/leave-requests')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        startDate: '2026-12-14',
        endDate: '2026-12-15',
        category: 'Casual Leave',
        reason: 'Family function at home town',
        department: 'Projects',
      });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toMatch(/^LV-\d{4}-\d{4}$/);
    expect(res.body.data.status).toBe('Pending Approval');
    expect(res.body.data.days).toBe(2);
    expect(res.body.data.period).toBe('14 Dec – 15 Dec 2026');

    const list = await request(app).get('/api/v1/crm/team/leave-requests').set('Authorization', `Bearer ${adminToken}`);
    expect(list.body.data.items.some((l: any) => l.id === res.body.data.id)).toBe(true);
  });
});

describe('CRM Reports Endpoints', () => {
  let adminToken: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-reports-test@ensis.in');
    adminToken = sa.token;
  });

  it('GET /api/v1/crm/reports/overview returns reports overview', async () => {
    const res = await request(app).get('/api/v1/crm/reports/overview').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.reports.length).toBeGreaterThan(0);
  });

  it('GET /api/v1/crm/reports/catalog returns catalog', async () => {
    const res = await request(app).get('/api/v1/crm/reports/catalog').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('GET /api/v1/crm/reports/unknown returns 404', async () => {
    const res = await request(app).get('/api/v1/crm/reports/nonexistent-report').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });
});

describe('CRM CSV Export Endpoints', () => {
  let adminToken: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-export-test@ensis.in');
    adminToken = sa.token;
  });

  it('GET /api/v1/crm/export/leads returns CSV', async () => {
    const res = await request(app).get('/api/v1/crm/export/leads').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('ID,Name,Phone,Email');
  });

  it('GET /api/v1/crm/export/clients returns CSV', async () => {
    const res = await request(app).get('/api/v1/crm/export/clients').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('Name,Contact,Phone');
  });

  it('GET /api/v1/crm/export/users returns CSV', async () => {
    const res = await request(app).get('/api/v1/crm/export/users').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('ID,Name,Email');
  });

  it('GET /api/v1/crm/export/quotations returns CSV', async () => {
    const res = await request(app).get('/api/v1/crm/export/quotations').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('QuotationNo,Client');
  });

  it('GET /api/v1/crm/export/purchase returns CSV', async () => {
    const res = await request(app).get('/api/v1/crm/export/purchase').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('ID,Type,Material');
  });

  it('GET /api/v1/crm/export/pipeline returns CSV', async () => {
    const res = await request(app).get('/api/v1/crm/export/pipeline').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
  });

  it('GET /api/v1/crm/export/unknown returns default CSV', async () => {
    const res = await request(app).get('/api/v1/crm/export/unknown-entity').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('Record-1');
  });
});
