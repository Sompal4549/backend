import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app, createTestAdmin } from './helpers';

describe('CRM Tasks (overview, CRUD, reschedule, daily reports)', () => {
  let adminToken: string;
  let createdId: string;

  beforeAll(async () => {
    const sa = await createTestAdmin('crm-tasks-test@ensis.in');
    adminToken = sa.token;
  });

  it('GET /crm/tasks/overview returns kpis and company tasks', async () => {
    const res = await request(app)
      .get('/api/v1/crm/tasks/overview')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.kpis).toBeDefined();
    expect(typeof res.body.data.kpis.today).toBe('number');
    expect(Array.isArray(res.body.data.companyTasks)).toBe(true);
    expect(res.body.data.companyTasks.length).toBeGreaterThan(0);
    expect(res.body.data.period).toBeTruthy();
  });

  it('POST /crm/tasks validates required fields', async () => {
    const res = await request(app)
      .post('/api/v1/crm/tasks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.fieldErrors.title).toBeTruthy();
    expect(res.body.fieldErrors.owner).toBeTruthy();
  });

  it('POST /crm/tasks creates a task', async () => {
    const res = await request(app)
      .post('/api/v1/crm/tasks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Verify material readiness',
        assignee: 'Ritu Sharma',
        department: 'Production',
        priority: 'High',
        dueDate: 'Today',
        dueTime: '04:00 PM',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toMatch(/^TSK-/);
    expect(res.body.data.title).toBe('Verify material readiness');
    createdId = res.body.data.id;
  });

  it('GET /crm/tasks/:id returns the created task', async () => {
    const res = await request(app)
      .get(`/api/v1/crm/tasks/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(createdId);
    expect(res.body.data.title).toBe('Verify material readiness');
    expect(res.body.data.status).toBeDefined();
    expect(res.body.data.assignedTo).toBeDefined();
  });

  it('PUT /crm/tasks/:id updates the task', async () => {
    const res = await request(app)
      .put(`/api/v1/crm/tasks/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'In Progress', priority: 'Urgent' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('In Progress');
    expect(res.body.data.priority).toBe('Urgent');
  });

  it('POST /crm/tasks/:id/reschedule persists the new due date', async () => {
    const res = await request(app)
      .post(`/api/v1/crm/tasks/${createdId}/reschedule`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ newDue: { day: 'Tomorrow', time: '10:00 AM' }, reason: 'Material delayed' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(createdId);

    const get = await request(app)
      .get(`/api/v1/crm/tasks/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(get.body.data.due).toContain('Tomorrow');
  });

  it('GET /crm/tasks/daily-reports/today returns today report', async () => {
    const res = await request(app)
      .get('/api/v1/crm/tasks/daily-reports/today')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.employee).toBeTruthy();
    expect(Array.isArray(res.body.data.lines)).toBe(true);
  });

  it('POST /crm/tasks/daily-reports submits a report', async () => {
    const res = await request(app)
      .post('/api/v1/crm/tasks/daily-reports')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ lines: [{ text: 'Progressed stall fabrication' }] });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.ok).toBe(true);
  });

  it('DELETE /crm/tasks/:id removes the task', async () => {
    const res = await request(app)
      .delete(`/api/v1/crm/tasks/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(createdId);
  });
});
