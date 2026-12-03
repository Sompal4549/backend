import { CrmInventoryItemModel, CrmStockMovementModel } from '../../models/crm/crm-inventory.model';
import { CrmDispatchModel, CrmProductionJobModel } from '../../models/crm/crm-production-job.model';
import { CrmProjectModel, CrmSiteVisitModel } from '../../models/crm/crm-project.model';
import { CrmPurchaseDocModel } from '../../models/crm/crm-purchase-doc.model';
import { CrmServiceTicketModel } from '../../models/crm/crm-service-ticket.model';
import { CrmAttendanceModel, CrmLeaveRequestModel, CrmOfficeRequestModel } from '../../models/crm/crm-team.model';
import { CrmRecord } from '../../models/crm-record.model';
import {
  DEFAULT_ATTENDANCE_ROWS_SEED,
  DEFAULT_DISPATCHES_SEED,
  DEFAULT_INVENTORY_ITEMS_SEED,
  DEFAULT_LEAVE_REQUESTS_SEED,
  DEFAULT_OFFICE_REQUESTS_SEED,
  DEFAULT_PRODUCTION_JOBS_SEED,
  DEFAULT_PROJECTS_SEED,
  DEFAULT_PURCHASE_DOCS_SEED,
  DEFAULT_SERVICE_TICKETS_SEED,
  DEFAULT_SITE_VISITS_SEED,
  DEFAULT_STOCK_MOVEMENTS_SEED,
} from './operations-seed.data';

async function seedIfEmpty(model: any, rows: any[], idField = 'id') {
  const count = await model.countDocuments();
  if (count > 0) return;
  for (const row of rows) {
    await model.findOneAndUpdate({ [idField]: row[idField] }, row, { upsert: true });
  }
}

export async function ensureProjectsSeeded() {
  await seedIfEmpty(CrmProjectModel, DEFAULT_PROJECTS_SEED);
  await seedIfEmpty(CrmSiteVisitModel, DEFAULT_SITE_VISITS_SEED);
}

export async function ensureProductionSeeded() {
  await seedIfEmpty(CrmProductionJobModel, DEFAULT_PRODUCTION_JOBS_SEED);
  await seedIfEmpty(CrmDispatchModel, DEFAULT_DISPATCHES_SEED);
}

export async function ensurePurchaseSeeded() {
  await seedIfEmpty(CrmPurchaseDocModel, DEFAULT_PURCHASE_DOCS_SEED);
}

export async function ensureInventorySeeded() {
  await seedIfEmpty(CrmInventoryItemModel, DEFAULT_INVENTORY_ITEMS_SEED, 'sku');
  await seedIfEmpty(CrmStockMovementModel, DEFAULT_STOCK_MOVEMENTS_SEED);
}

export async function ensureServiceSeeded() {
  await seedIfEmpty(CrmServiceTicketModel, DEFAULT_SERVICE_TICKETS_SEED);
}

export async function ensureTeamSeeded(date?: string) {
  await seedIfEmpty(CrmLeaveRequestModel, DEFAULT_LEAVE_REQUESTS_SEED);
  await seedIfEmpty(CrmOfficeRequestModel, DEFAULT_OFFICE_REQUESTS_SEED);
  const targetDate = date || new Date().toISOString().slice(0, 10);
  const existing = await CrmAttendanceModel.findOne({ date: targetDate });
  if (!existing) {
    await CrmAttendanceModel.findOneAndUpdate(
      { date: targetDate },
      {
        date: targetDate,
        teamSize: DEFAULT_ATTENDANCE_ROWS_SEED.length,
        summary: {
          present: DEFAULT_ATTENDANCE_ROWS_SEED.filter((r) => r.status === 'Present').length,
          leave: DEFAULT_ATTENDANCE_ROWS_SEED.filter((r) => r.status === 'Leave').length,
          absent: DEFAULT_ATTENDANCE_ROWS_SEED.filter((r) => r.status === 'Absent').length,
        },
        rows: DEFAULT_ATTENDANCE_ROWS_SEED,
      },
      { upsert: true }
    );
  }
}

function nowTimeLabel() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function todayLabel() {
  return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export async function handleOperationalWorkflow(
  form: string,
  intent: string,
  payload: Record<string, any>,
  actorName = 'System'
): Promise<string | null> {
  const isDraft = intent === 'draft';

  switch (form) {
    case 'project': {
      await ensureProjectsSeeded();
      const id = String(payload.id || `PJ-${Date.now().toString().slice(-4)}`);
      const status = isDraft ? 'Draft' : 'On track';
      await CrmProjectModel.findOneAndUpdate(
        { id },
        {
          id,
          name: payload.name || 'Project',
          type: payload.type || 'Turnkey',
          client: payload.client || '',
          opportunity: payload.opportunity || '',
          site: payload.site || '',
          address: payload.address || '',
          start: payload.start || '',
          plannedEnd: payload.target || '',
          contractValue: Number(payload.budget || 0),
          priority: payload.priority || 'Medium',
          manager: payload.manager || '',
          assignedBy: payload.assignedBy || actorName,
          sponsor: payload.sponsor || '',
          scope: Array.isArray(payload.scope) ? payload.scope.join(', ') : payload.scope || '',
          milestones: Array.isArray(payload.milestones)
            ? payload.milestones.map((m: any, idx: number) => ({
                id: m.id || `m${idx + 1}`,
                name: m.name,
                owner: m.owner || payload.manager || actorName,
                due: m.date || m.due || '',
                status: m.status || 'Pending',
                progress: Number(m.progress || 0),
                weight: Number(m.weight || 25),
                remarks: m.remarks || '',
              }))
            : [],
          team: Array.isArray(payload.team) ? payload.team : [],
          suppliers: Array.isArray(payload.suppliers) ? payload.suppliers : [],
          attachments: Array.isArray(payload.attachments) ? payload.attachments : [],
          nextMilestone: payload.milestones?.[0]?.date || payload.target || '',
          nextMilestoneLabel: payload.milestones?.[0]?.name || 'Kickoff',
          status,
          stageLabel: isDraft ? 'Draft' : 'Execution',
          stageTone: isDraft ? 'neutral' : 'info',
          isDeleted: false,
        },
        { upsert: true, new: true }
      );
      return id;
    }

    case 'milestone': {
      await ensureProjectsSeeded();
      const projectId = String(payload.projectId || 'PJ-2026-0018');
      const project = await CrmProjectModel.findOne({ id: projectId });
      if (project) {
        const list = Array.isArray(project.milestones) ? [...project.milestones] : [];
        const idx = list.findIndex((m: any) => m.name === payload.name);
        const entry = {
          id: idx >= 0 ? list[idx].id : `m${list.length + 1}`,
          name: payload.name,
          owner: payload.owner,
          due: payload.due,
          status: payload.status,
          progress: Number(payload.progress || 0),
          weight: Number(payload.weight || 25),
        };
        if (idx >= 0) list[idx] = entry;
        else list.push(entry);
        const totalWeight = list.reduce((s, m) => s + Number(m.weight || 0), 0) || 100;
        const overallProgress = Math.round(
          list.reduce((s, m) => s + (Number(m.progress || 0) * Number(m.weight || 0)) / totalWeight, 0)
        );
        project.milestones = list;
        project.progress = Math.min(100, overallProgress);
        project.markModified('milestones');
        await project.save();
      }
      return projectId;
    }

    case 'siteVisit': {
      await ensureProjectsSeeded();
      const id = String(payload.id || `SV-${Date.now().toString().slice(-4)}`);
      const rawProject = String(payload.project || '');
      const projectId = rawProject.split('/')[0].trim() || rawProject;
      await CrmSiteVisitModel.findOneAndUpdate(
        { id },
        {
          id,
          projectId,
          projectLabel: rawProject,
          client: String(payload.client || rawProject.split('/')[1] || '').trim(),
          location: payload.location || payload.site || '',
          site: payload.site || '',
          visitDate: payload.date || todayLabel(),
          time: payload.time || '',
          engineer: payload.engineer || actorName,
          contact: payload.contact || '',
          purpose: payload.purpose || 'Site visit',
          checklist: Array.isArray(payload.checklist) ? payload.checklist : [],
          observations: payload.observations || '',
          followUpTask: payload.followUpTask || '',
          followUpOwner: payload.followUpOwner || '',
          followUpDue: payload.followUpDue || '',
          nextVisit: payload.nextVisit || '',
          attachments: Array.isArray(payload.attachments) ? payload.attachments : [],
          acknowledged: Boolean(payload.acknowledged),
          status: payload.acknowledged ? 'Completed' : 'Scheduled',
        },
        { upsert: true }
      );
      return id;
    }

    case 'handoverSignoff':
    case 'handoverComplete': {
      await ensureProjectsSeeded();
      const projectId = String(payload.projectId || 'PJ-2026-0018');
      const status = form === 'handoverComplete' ? 'Completed' : 'Handover Signoff Requested';
      await CrmProjectModel.findOneAndUpdate(
        { id: projectId },
        {
          status: form === 'handoverComplete' ? 'Completed' : 'Review pending',
          stageLabel: status,
          stageTone: form === 'handoverComplete' ? 'success' : 'warning',
          progress: form === 'handoverComplete' ? 100 : undefined,
          handover: { ...payload, status, updatedAt: new Date().toISOString() },
        },
        { upsert: false }
      );
      return projectId;
    }

    case 'productionJob': {
      await ensureProductionSeeded();
      const id = String(payload.id || `JB-${Date.now().toString().slice(-4)}`);
      await CrmProductionJobModel.findOneAndUpdate(
        { id },
        {
          id,
          salesOrder: payload.salesOrder || '',
          client: payload.client || '',
          product: Array.isArray(payload.items) && payload.items[0]?.name ? payload.items[0].name : 'Production Job',
          source: payload.source || '',
          priority: payload.priority || 'Medium',
          workshop: payload.workshop || 'Ghaziabad',
          manager: payload.manager || actorName,
          assignee: payload.assignee || actorName,
          assignedBy: payload.assignedBy || actorName,
          plannedStart: payload.plannedStart || '',
          qcPlanned: payload.qcPlanned || '',
          dispatchPlanned: payload.dispatchPlanned || '',
          operations: Array.isArray(payload.operations) ? payload.operations : [],
          items: Array.isArray(payload.items) ? payload.items : [],
          plan: Array.isArray(payload.plan) ? payload.plan : [],
          materials: Array.isArray(payload.materials) ? payload.materials : [],
          note: payload.note || '',
          stageLabel: isDraft ? 'Draft' : 'Material planning',
          stageTone: isDraft ? 'neutral' : 'info',
          statusLabel: isDraft ? 'Draft' : 'In progress',
          statusTone: 'success',
          statusIcon: 'check',
          isDeleted: false,
        },
        { upsert: true }
      );
      return id;
    }

    case 'materialPlan': {
      await ensureProductionSeeded();
      await ensureInventorySeeded();
      const jobId = String(payload.jobId || 'JB-0086');
      await CrmProductionJobModel.findOneAndUpdate(
        { id: jobId },
        { materials: Array.isArray(payload.materials) ? payload.materials : [] }
      );
      if (Array.isArray(payload.materials) && intent !== 'draft') {
        for (const mat of payload.materials) {
          const item = await CrmInventoryItemModel.findOne({
            $or: [{ sku: mat.item }, { name: { $regex: `^${String(mat.item || '').trim()}$`, $options: 'i' } }],
          });
          if (item && Number(mat.reserved || 0) > 0) {
            item.reserved = Math.min(item.onHand, Number(mat.reserved || 0));
            await item.save();
          }
        }
      }
      return jobId;
    }

    case 'qcApprove':
    case 'qcRework': {
      await ensureProductionSeeded();
      const jobId = String(payload.jobId || 'JB-0090');
      const approved = form === 'qcApprove' && !isDraft;
      const rework = form === 'qcRework';
      await CrmProductionJobModel.findOneAndUpdate(
        { id: jobId },
        {
          qcReview: { ...payload, updatedAt: new Date().toISOString() },
          stageLabel: rework ? 'Rework' : approved ? 'Packing' : 'QC',
          stageTone: rework ? 'danger' : approved ? 'success' : 'warning',
          statusLabel: rework ? 'Rework Required' : approved ? 'Ready to dispatch' : 'QC pending',
          statusTone: rework ? 'danger' : approved ? 'success' : 'warning',
          progress: rework ? 65 : approved ? 95 : 80,
        }
      );
      return jobId;
    }

    case 'dispatch': {
      await ensureProductionSeeded();
      const id = String(payload.id || `DS-${Date.now().toString().slice(-4)}`);
      await CrmDispatchModel.findOneAndUpdate(
        { id },
        {
          id,
          salesOrder: payload.salesOrder || '',
          jobId: payload.jobId || '',
          client: payload.client || '',
          qcStatus: payload.qcStatus || 'QC Passed',
          unitsReleased: Number(payload.unitsReleased || 0),
          dispatchDate: payload.dispatchDate || new Date().toISOString().slice(0, 10),
          deliveryExpected: payload.deliveryExpected || '',
          siteAddress: payload.siteAddress || '',
          contactPerson: payload.contactPerson || '',
          contactNumber: payload.contactNumber || '',
          lines: Array.isArray(payload.lines) ? payload.lines : [],
          transporter: payload.transporter || '',
          vehicleNo: payload.vehicleNo || '',
          lrNumber: payload.lrNumber || '',
          freight: Number(payload.freight || 0),
          paidBy: payload.paidBy || 'Company',
          responsible: payload.responsible || actorName,
          status: isDraft ? 'Draft' : 'Dispatched',
          note: payload.note || '',
          attachments: Array.isArray(payload.attachments) ? payload.attachments : [],
        },
        { upsert: true }
      );
      if (payload.jobId && !isDraft) {
        await CrmProductionJobModel.findOneAndUpdate(
          { id: payload.jobId },
          { stageLabel: 'Dispatched', stageTone: 'success', statusLabel: 'Dispatched', statusTone: 'success', progress: 100 }
        );
      }
      return id;
    }

    case 'purchaseRequest': {
      await ensurePurchaseSeeded();
      const id = String(payload.id || `PR-${Date.now().toString().slice(-4)}`);
      const total = Array.isArray(payload.lines)
        ? payload.lines.reduce((s: number, l: any) => s + Number(l.qty || 0) * Number(l.rate || 0), 0)
        : 0;
      const firstItem = payload.lines?.[0]?.name || payload.material || 'Material Request';
      await CrmPurchaseDocModel.findOneAndUpdate(
        { id },
        {
          id,
          kind: 'request',
          status: isDraft ? 'Draft' : 'Awaiting approval',
          statusTone: isDraft ? 'neutral' : 'warning',
          statusIcon: 'clock',
          title: firstItem,
          linkedTo: payload.relatedJob || payload.linkedJob || '-',
          requestedBy: payload.requestedBy || actorName,
          department: payload.department || 'Production',
          warehouse: payload.warehouse || 'WH-A',
          date: payload.requestDate || new Date().toISOString().slice(0, 10),
          dueDate: payload.requiredDate || '',
          totalAmount: total,
          payload: { ...payload, id },
          isDeleted: false,
        },
        { upsert: true }
      );
      return id;
    }

    case 'purchaseOrder': {
      await ensurePurchaseSeeded();
      const id = String(payload.id || `PO-${Date.now().toString().slice(-4)}`);
      const total = Array.isArray(payload.lines)
        ? payload.lines.reduce((s: number, l: any) => {
            const sub = Number(l.qty || 0) * Number(l.rate || 0);
            return s + sub + (sub * Number(l.gst || 0)) / 100;
          }, 0)
        : Number(payload.total || 0);
      await CrmPurchaseDocModel.findOneAndUpdate(
        { id },
        {
          id,
          kind: 'order',
          status: isDraft ? 'Draft' : 'Confirmed',
          statusTone: isDraft ? 'neutral' : 'success',
          statusIcon: 'check',
          vendor: payload.supplier || '',
          supplier: payload.supplier || '',
          linkedTo: payload.linkedJob || payload.fromRequest || '',
          warehouse: payload.deliverTo || 'WH-A',
          date: payload.poDate || new Date().toISOString().slice(0, 10),
          dueDate: payload.dueDate || '',
          totalAmount: Math.round(total),
          receivedSummary: '0% (0 / 0)',
          payload: { ...payload, id, totalAmount: Math.round(total) },
          isDeleted: false,
        },
        { upsert: true }
      );
      if (payload.fromRequest && !isDraft) {
        const prId = String(payload.fromRequest).split(' ')[0].trim();
        await CrmPurchaseDocModel.findOneAndUpdate(
          { id: prId, kind: 'request' },
          { status: 'PO issued', statusTone: 'success', statusIcon: 'check' }
        );
      }
      return id;
    }

    case 'vendor': {
      await ensurePurchaseSeeded();
      const id = String(payload.id || `VND-${Date.now().toString().slice(-4)}`);
      await CrmPurchaseDocModel.findOneAndUpdate(
        { id },
        {
          id,
          kind: 'vendor',
          status: payload.status || 'Active',
          vendor: payload.name || '',
          supplier: payload.name || '',
          payload: { ...payload, id },
          isDeleted: false,
        },
        { upsert: true }
      );
      return id;
    }

    case 'goodsReceipt': {
      await ensurePurchaseSeeded();
      await ensureInventorySeeded();
      const id = String(payload.id || `GRN-${Date.now().toString().slice(-4)}`);
      await CrmPurchaseDocModel.findOneAndUpdate(
        { id },
        {
          id,
          kind: 'grn',
          status: isDraft ? 'Draft' : 'Completed',
          vendor: payload.vendor || '',
          linkedTo: payload.poNumber || '',
          warehouse: payload.warehouse || 'WH-A',
          date: payload.receivedDate || new Date().toISOString().slice(0, 10),
          payload: { ...payload, id },
          isDeleted: false,
        },
        { upsert: true }
      );
      if (!isDraft && Array.isArray(payload.lines)) {
        for (const line of payload.lines) {
          const acceptedQty = Number(line.accepted || 0);
          if (acceptedQty <= 0) continue;
          const item = await CrmInventoryItemModel.findOne({
            $or: [
              ...(line.sku ? [{ sku: line.sku }] : []),
              { name: { $regex: `^${String(line.name || '').trim()}$`, $options: 'i' } },
            ],
          });
          if (item) {
            item.onHand = Number(item.onHand || 0) + acceptedQty;
            await item.save();
          }
          await CrmStockMovementModel.create({
            id: `MOV-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
            date: todayLabel(),
            time: nowTimeLabel(),
            type: { label: 'Receipt', tone: 'success' },
            reference: id,
            item: line.name || 'Item',
            sku: line.sku || item?.sku || 'SKU',
            from: '-',
            to: payload.warehouse || 'WH-A',
            qty: `+${acceptedQty}`,
            qtyTone: 'success',
            reason: 'Purchase receipt',
            remarks: `Against ${payload.poNumber || id}`,
            by: payload.receiver || actorName,
          });
        }
        if (payload.poNumber) {
          await CrmPurchaseDocModel.findOneAndUpdate(
            { id: payload.poNumber, kind: 'order' },
            { status: 'Received', statusTone: 'success', receivedSummary: '100% received' }
          );
        }
      }
      return id;
    }

    case 'stockIssue':
    case 'stockTransfer':
    case 'stockAdjustment': {
      await ensureInventorySeeded();
      const sku = String(payload.sku || '').trim();
      const item = await CrmInventoryItemModel.findOne({
        $or: [{ sku }, { name: { $regex: `^${sku}$`, $options: 'i' } }],
      });
      if (form === 'stockIssue') {
        const qty = Number(payload.qty || 0);
        if (item) {
          item.onHand = Math.max(0, Number(item.onHand || 0) - qty);
          item.reserved = Math.max(0, Number(item.reserved || 0) - qty);
          await item.save();
        }
        const id = String(payload.issueNo || `MI-${Date.now().toString().slice(-4)}`);
        await CrmStockMovementModel.findOneAndUpdate(
          { id },
          {
            id,
            date: todayLabel(),
            time: nowTimeLabel(),
            type: { label: 'Issue', tone: 'danger' },
            reference: id,
            item: item?.name || sku,
            sku: item?.sku || sku,
            from: payload.warehouse || 'WH-A',
            to: '-',
            qty: `-${qty}`,
            qtyTone: 'danger',
            reason: payload.reason || 'Job issue',
            remarks: `For ${payload.job || ''}`,
            by: payload.issuedTo || actorName,
            payload,
          },
          { upsert: true }
        );
        return id;
      }
      if (form === 'stockTransfer') {
        const qty = Number(payload.qty || 0);
        if (item && Array.isArray(item.locations)) {
          const fromLoc = item.locations.find((l: any) => l.warehouse === payload.from);
          let toLoc = item.locations.find((l: any) => l.warehouse === payload.to);
          if (fromLoc) fromLoc.onHand = Math.max(0, Number(fromLoc.onHand || 0) - qty);
          if (!toLoc) {
            toLoc = { warehouse: payload.to, rack: 'A1', onHand: 0, reserved: 0, reservations: [] };
            item.locations.push(toLoc);
          }
          toLoc.onHand = Number(toLoc.onHand || 0) + qty;
          item.markModified('locations');
          await item.save();
        }
        const id = String(payload.transferNo || `TR-${Date.now().toString().slice(-4)}`);
        await CrmStockMovementModel.findOneAndUpdate(
          { id },
          {
            id,
            date: todayLabel(),
            time: nowTimeLabel(),
            type: { label: 'Transfer', tone: 'info' },
            reference: id,
            item: item?.name || sku,
            sku: item?.sku || sku,
            from: payload.from || 'WH-A',
            to: payload.to || 'WH-B',
            qty: `${qty}`,
            qtyTone: 'success',
            reason: payload.reason || 'Transfer',
            remarks: `Checked by ${payload.checkedBy || actorName}`,
            by: payload.requestedBy || actorName,
            payload,
          },
          { upsert: true }
        );
        return id;
      }
      const physical = Number(payload.physical || 0);
      const diff = item ? physical - Number(item.onHand || 0) : 0;
      if (item) {
        item.onHand = physical;
        await item.save();
      }
      const id = String(payload.adjustmentNo || `ADJ-${Date.now().toString().slice(-4)}`);
      await CrmStockMovementModel.findOneAndUpdate(
        { id },
        {
          id,
          date: todayLabel(),
          time: nowTimeLabel(),
          type: { label: 'Adjustment', tone: diff >= 0 ? 'success' : 'warning' },
          reference: id,
          item: item?.name || sku,
          sku: item?.sku || sku,
          from: payload.warehouse || 'WH-A',
          to: payload.warehouse || 'WH-A',
          qty: `${diff >= 0 ? '+' : ''}${diff}`,
          qtyTone: diff >= 0 ? 'success' : 'danger',
          reason: payload.reason || 'Stock audit adjustment',
          remarks: payload.justification || '',
          by: payload.submittedBy || actorName,
          payload,
        },
        { upsert: true }
      );
      return id;
    }

    case 'serviceTicket': {
      await ensureServiceSeeded();
      const id = String(payload.id || `SR-${Date.now().toString().slice(-4)}`);
      await CrmServiceTicketModel.findOneAndUpdate(
        { id },
        {
          id,
          status: isDraft ? 'Draft' : 'Open',
          statusTone: 'info',
          client: payload.client || '',
          equipment: payload.equipment || 'Equipment',
          salesOrder: payload.sourceOrder || '',
          issue: payload.subject || payload.category || 'Service request',
          subject: payload.subject || '',
          category: payload.category || '',
          priority: payload.priority || 'Normal',
          raisedOn: payload.reportedOn || new Date().toISOString().slice(0, 10),
          owner: payload.owner || actorName,
          contact: payload.contact || '',
          phone: payload.phone || '',
          email: payload.email || '',
          serviceType: payload.serviceType || 'Remote',
          description: payload.description || '',
          dueLabel: payload.dueDate || 'Today',
          overdue: false,
          timeline: [
            { title: 'Ticket created', text: `Service ticket ${id} logged.`, at: `${todayLabel()}, ${nowTimeLabel()}`, done: true },
          ],
          isDeleted: false,
        },
        { upsert: true }
      );
      return id;
    }

    case 'serviceSchedule': {
      await ensureServiceSeeded();
      const id = String(payload.ticketId || payload.id || 'SR-0046');
      await CrmServiceTicketModel.findOneAndUpdate(
        { id },
        {
          status: 'Scheduled',
          statusTone: 'violet',
          schedule: payload,
        }
      );
      return id;
    }

    case 'closureRequest':
    case 'closureClose': {
      await ensureServiceSeeded();
      const id = String(payload.ticketId || payload.id || 'SR-0046');
      const isClosed = form === 'closureClose' && !isDraft;
      await CrmServiceTicketModel.findOneAndUpdate(
        { id },
        {
          status: isClosed ? 'Closed' : 'Pending Closure',
          statusTone: isClosed ? 'success' : 'warning',
          resolution: payload.resolution || (isClosed ? 'Resolved' : 'Pending signoff'),
          closure: payload,
        }
      );
      return id;
    }

    case 'attendanceEdit': {
      const targetDate = payload.date || new Date().toISOString().slice(0, 10);
      await ensureTeamSeeded(targetDate);
      const doc = await CrmAttendanceModel.findOne({ date: targetDate });
      if (doc) {
        const rows = Array.isArray(doc.rows) ? [...doc.rows] : [];
        const idx = rows.findIndex((r: any) => r.staffId === payload.staffId);
        if (idx >= 0) {
          rows[idx] = {
            ...rows[idx],
            status: payload.status,
            checkIn: payload.checkIn || '',
            checkOut: payload.checkOut || '',
            source: payload.source || 'Manual Entry',
            notes: payload.notes || '',
          };
        } else {
          rows.push({
            staffId: payload.staffId,
            name: payload.staffName || payload.staffId,
            department: payload.department || 'General',
            branch: payload.branch || 'Ghaziabad',
            status: payload.status,
            checkIn: payload.checkIn || '',
            checkOut: payload.checkOut || '',
            scheduled: '09:00 – 18:00',
            source: payload.source || 'Manual Entry',
            notes: payload.notes || '',
            month: { present: 12, absent: 0, scheduled: 13 },
          });
        }
        doc.rows = rows;
        doc.teamSize = rows.length;
        doc.summary = {
          present: rows.filter((r: any) => r.status === 'Present').length,
          leave: rows.filter((r: any) => r.status === 'Leave').length,
          absent: rows.filter((r: any) => r.status === 'Absent').length,
        };
        doc.markModified('rows');
        doc.markModified('summary');
        await doc.save();
      }
      return String(payload.staffId);
    }

    case 'leaveDecision': {
      await ensureTeamSeeded();
      const id = String(payload.id);
      const nextStatus =
        payload.decision === 'Approve' ? 'Approved' : payload.decision === 'Reject' ? 'Rejected' : 'Returned';
      const existing = await CrmLeaveRequestModel.findOne({ id });
      const prevDays = existing?.days ?? Number(payload.days || 0);
      const balanceBefore = existing?.balanceBefore ?? Number(payload.balance || 14);
      const balanceAfter =
        nextStatus === 'Approved' ? Math.max(0, balanceBefore - prevDays) : balanceBefore;
      await CrmLeaveRequestModel.findOneAndUpdate(
        { id },
        {
          status: nextStatus,
          decisionComment: payload.comment || '',
          decidedBy: actorName,
          decidedAt: new Date().toISOString(),
          balanceAfter,
        }
      );
      return id;
    }

    case 'officeRequest': {
      await ensureTeamSeeded();
      const id = String(payload.id || `OR-${Date.now().toString().slice(-4)}`);
      await CrmOfficeRequestModel.findOneAndUpdate(
        { id },
        {
          id,
          subject: payload.subject || 'Office Request',
          type: payload.type || 'Equipment Request',
          branch: payload.branch || 'Ghaziabad',
          raisedBy: payload.raisedBy || actorName,
          assignedTo: payload.assignedTo || '',
          priority: payload.priority || 'Medium',
          raisedOn: payload.raisedOn || new Date().toISOString().slice(0, 10),
          due: payload.due || '',
          estimate: Number(payload.estimate || 0),
          actualCost: Number(payload.actualCost || 0),
          status: payload.status || 'Review pending',
          statusTone: payload.status === 'Assigned' || payload.status === 'Closed' ? 'success' : 'accent',
          description: payload.description || '',
          approvalBy: payload.approvalBy || '',
          isDeleted: false,
        },
        { upsert: true }
      );
      return id;
    }

    case 'campaign':
    case 'template': {
      const id = String(payload.code || payload.name || `MK-${Date.now().toString().slice(-4)}`);
      await CrmRecord.findOneAndUpdate(
        { key: `marketing.${form}.${id}` },
        { key: `marketing.${form}.${id}`, data: { id, form, intent, ...payload, updatedAt: new Date().toISOString() } },
        { upsert: true }
      );
      return id;
    }

    default:
      return null;
  }
}
