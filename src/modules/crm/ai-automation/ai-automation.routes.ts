import { Router, type Request } from 'express';
import { successResponse, errorResponse } from '../../../utils/api-response';
import {
  defaultAiAgentData,
  defaultAiCallingData,
  defaultAlertsData,
  defaultAppointmentsData,
  defaultAssignmentRulesData,
  defaultAutomationFlowsData,
  defaultConversationsData,
  defaultKnowledgeData,
  defaultUsageBudgetData,
  getOrSeedDomain,
  saveDomain,
} from './ai-automation.store';

export const crmAiAutomationRouter = Router();

type RoleBucket = 'superadmin' | 'manager' | 'staff';

function resolveRole(req: Request): RoleBucket {
  const actor = (req as any).crmActor as { roleTier?: string; crmRole?: string } | undefined;
  if (actor?.roleTier === 'superadmin') return 'superadmin';
  if (actor?.roleTier === 'manager') return 'manager';
  if (actor?.roleTier === 'user') return 'staff';
  const raw = String(actor?.crmRole || 'User').toLowerCase();
  if (raw.includes('super')) return 'superadmin';
  if (raw.includes('manager') || raw.includes('admin')) return 'manager';
  return 'staff';
}

function resolveActor(req: Request): string {
  const actor = (req as any).crmActor as { name?: string } | undefined;
  return actor?.name?.trim() || 'Executive A';
}

// ---------------------------------------------------------------------------
// 098 / 099 — Conversations & Human Handover
// ---------------------------------------------------------------------------
crmAiAutomationRouter.get('/conversations', async (req, res) => {
  try {
    const role = resolveRole(req);
    const tab = String(req.query.tab || 'needs-attention');
    const search = String(req.query.q || '').toLowerCase();
    const data = await getOrSeedDomain('conversations', defaultConversationsData);

    let list = [...data.summaries];
    if (role === 'staff') {
      list = list.filter((c) => c.owner === 'Executive A' || c.owner === 'Unassigned');
    }

    switch (tab) {
      case 'needs-attention':
      case 'needs-my-reply':
        list = list.filter((c) => c.status === 'Needs Attention' || c.unreadCount > 0);
        break;
      case 'my-conversations':
        list = list.filter((c) => c.owner === 'Executive A');
        break;
      case 'team-queue':
        list = list.filter((c) => c.owner !== 'Executive A' && c.owner !== 'Unassigned');
        break;
      case 'unassigned':
        list = list.filter((c) => c.owner === 'Unassigned');
        break;
      case 'my-followups':
        list = list.filter((c) => Boolean(c.nextActionDue));
        break;
    }

    if (search) {
      list = list.filter(
        (c) =>
          c.customerName.toLowerCase().includes(search) ||
          c.requirement.toLowerCase().includes(search) ||
          c.id.toLowerCase().includes(search),
      );
    }

    return successResponse(res, list, 'Conversations retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load conversations', 500);
  }
});

crmAiAutomationRouter.get('/conversations/:id', async (req, res) => {
  try {
    const role = resolveRole(req);
    const data = await getOrSeedDomain('conversations', defaultConversationsData);
    const summary = data.summaries.find((s) => s.id === req.params.id);
    if (!summary) return errorResponse(res, 'Conversation not found', 404);

    if (role === 'staff' && summary.owner !== 'Executive A' && summary.owner !== 'Unassigned') {
      return errorResponse(res, 'You may need access from your Manager to view this record.', 403);
    }

    const messages = data.messages.filter((m) => m.conversationId === summary.id);
    const handoverHistory = data.handoverHistory.filter((h) => h.conversationId === summary.id);

    return successResponse(
      res,
      {
        summary,
        messages,
        customerContext: {
          linkedLead: summary.id,
          linkedRequirement: `${summary.customerName} — ${summary.requirement}`,
          linkedQuotation: summary.id === 'EN-1043' ? 'QT-0153 / R2' : '—',
          linkedOrder: '—',
        },
        handoverHistory,
      },
      'Conversation detail retrieved',
    );
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load conversation detail', 500);
  }
});

crmAiAutomationRouter.post('/conversations/:id/reply', async (req, res) => {
  try {
    const actor = resolveActor(req);
    const { content, channel } = req.body || {};
    if (!content || !String(content).trim()) {
      return errorResponse(res, 'Reply content is required', 400);
    }

    const data = await getOrSeedDomain('conversations', defaultConversationsData);
    const summary = data.summaries.find((s) => s.id === req.params.id);
    if (!summary) return errorResponse(res, 'Conversation not found', 404);

    const newMsg = {
      id: `m-${Date.now()}`,
      conversationId: summary.id,
      sender: 'user',
      senderName: actor,
      content: String(content).trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      channel: channel || summary.channel,
    };

    data.messages.push(newMsg);
    summary.lastMessagePreview = newMsg.content;
    summary.lastMessageAt = newMsg.timestamp;
    summary.unreadCount = 0;
    if (!summary.aiPaused) {
      summary.aiPaused = true;
      summary.handoverNote = `${actor} is handling this enquiry. AI replies and sales follow-ups are paused.`;
      data.handoverHistory.unshift({
        id: `ho-${Date.now()}`,
        conversationId: summary.id,
        action: 'paused',
        actor,
        actorRole: resolveRole(req),
        reason: 'Human reply sent; AI paused automatically.',
        timestamp: new Date().toLocaleString(),
      });
    }

    await saveDomain('conversations', data);
    return successResponse(res, newMsg, 'Reply saved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to send reply', 500);
  }
});

crmAiAutomationRouter.post('/conversations/:id/resume-ai', async (req, res) => {
  try {
    const role = resolveRole(req);
    if (role === 'staff') {
      return errorResponse(res, 'Only Manager or Super Admin can resume AI.', 403);
    }
    const actor = resolveActor(req);
    const data = await getOrSeedDomain('conversations', defaultConversationsData);
    const summary = data.summaries.find((s) => s.id === req.params.id);
    if (!summary) return errorResponse(res, 'Conversation not found', 404);

    summary.aiPaused = false;
    summary.handoverNote = undefined;
    data.handoverHistory.unshift({
      id: `ho-${Date.now()}`,
      conversationId: summary.id,
      action: 'resumed',
      actor,
      actorRole: role,
      reason: String(req.body?.reason || 'Authorised AI resume'),
      timestamp: new Date().toLocaleString(),
    });

    await saveDomain('conversations', data);
    return successResponse(res, summary, 'AI resumed');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to resume AI', 500);
  }
});

crmAiAutomationRouter.post('/conversations/:id/assign', async (req, res) => {
  try {
    const role = resolveRole(req);
    if (role === 'staff') {
      return errorResponse(res, 'Staff cannot reassign owner. Use Request Manager Help.', 403);
    }
    const owner = String(req.body?.owner || 'Executive B');
    const data = await getOrSeedDomain('conversations', defaultConversationsData);
    const summary = data.summaries.find((s) => s.id === req.params.id);
    if (!summary) return errorResponse(res, 'Conversation not found', 404);

    summary.owner = owner;
    await saveDomain('conversations', data);
    return successResponse(res, summary, 'Conversation owner updated');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to assign conversation', 500);
  }
});

crmAiAutomationRouter.post('/conversations/:id/request-help', async (req, res) => {
  try {
    const actor = resolveActor(req);
    const data = await getOrSeedDomain('conversations', defaultConversationsData);
    const summary = data.summaries.find((s) => s.id === req.params.id);
    if (!summary) return errorResponse(res, 'Conversation not found', 404);

    data.handoverHistory.unshift({
      id: `ho-${Date.now()}`,
      conversationId: summary.id,
      action: 'paused',
      actor,
      actorRole: 'Staff',
      reason: String(req.body?.note || 'Escalated to Manager for assistance'),
      timestamp: new Date().toLocaleString(),
    });
    await saveDomain('conversations', data);
    return successResponse(res, { escalated: true }, 'Manager help requested');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to request manager help', 500);
  }
});

crmAiAutomationRouter.post('/conversations/:id/next-action', async (req, res) => {
  try {
    const { nextAction, nextActionDue } = req.body || {};
    const data = await getOrSeedDomain('conversations', defaultConversationsData);
    const summary = data.summaries.find((s) => s.id === req.params.id);
    if (!summary) return errorResponse(res, 'Conversation not found', 404);

    if (nextAction) summary.nextAction = String(nextAction);
    if (nextActionDue) summary.nextActionDue = String(nextActionDue);
    await saveDomain('conversations', data);
    return successResponse(res, summary, 'Next action updated');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to update next action', 500);
  }
});

crmAiAutomationRouter.post('/conversations/:id/resolve', async (req, res) => {
  try {
    const data = await getOrSeedDomain('conversations', defaultConversationsData);
    const summary = data.summaries.find((s) => s.id === req.params.id);
    if (!summary) return errorResponse(res, 'Conversation not found', 404);

    summary.status = 'Resolved';
    summary.unreadCount = 0;
    await saveDomain('conversations', data);
    return successResponse(res, summary, 'Conversation resolved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to resolve conversation', 500);
  }
});

// ---------------------------------------------------------------------------
// 100 — AI Assistant Setup (Super Admin only)
// ---------------------------------------------------------------------------
crmAiAutomationRouter.get('/administration/ai-agent', async (req, res) => {
  try {
    if (resolveRole(req) !== 'superadmin') {
      return errorResponse(res, 'AI Assistant Setup is restricted to Super Admin.', 403);
    }
    const data = await getOrSeedDomain('ai_agent', defaultAiAgentData);
    return successResponse(res, data, 'AI agent configuration retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load AI agent setup', 500);
  }
});

crmAiAutomationRouter.put('/administration/ai-agent', async (req, res) => {
  try {
    if (resolveRole(req) !== 'superadmin') {
      return errorResponse(res, 'Only Super Admin can update AI Assistant Setup.', 403);
    }
    const current = await getOrSeedDomain('ai_agent', defaultAiAgentData);
    const updated = { ...current, ...(req.body || {}) };
    await saveDomain('ai_agent', updated);
    return successResponse(res, updated, 'AI agent draft saved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to save AI agent setup', 500);
  }
});

crmAiAutomationRouter.post('/administration/ai-agent/test', async (req, res) => {
  try {
    if (resolveRole(req) !== 'superadmin') {
      return errorResponse(res, 'Only Super Admin can run AI agent test sessions.', 403);
    }
    const current = await getOrSeedDomain('ai_agent', defaultAiAgentData);
    return successResponse(
      res,
      {
        version: current.version,
        scenarios: current.testScenarios,
        passed: current.passedScenarios,
        needReview: current.failedScenarios,
        ranAt: new Date().toISOString(),
      },
      'Test session completed',
    );
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to run test session', 500);
  }
});

// ---------------------------------------------------------------------------
// 101 — Knowledge & AI Answer Review (+ Detail p. 53)
// ---------------------------------------------------------------------------
crmAiAutomationRouter.get('/automation/knowledge', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Knowledge review requires Manager or Super Admin access.', 403);
    }
    const data = await getOrSeedDomain('knowledge', defaultKnowledgeData);
    return successResponse(res, data, 'Knowledge sources retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load knowledge sources', 500);
  }
});

crmAiAutomationRouter.get('/automation/knowledge/:id', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Knowledge review requires Manager or Super Admin access.', 403);
    }
    const data = await getOrSeedDomain('knowledge', defaultKnowledgeData);
    const item = data.sources.find((s) => s.id === req.params.id);
    if (!item) return errorResponse(res, 'Knowledge source not found', 404);
    return successResponse(res, item, 'Knowledge source detail retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load knowledge source', 500);
  }
});

crmAiAutomationRouter.post('/automation/knowledge/:id/review', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Staff cannot approve or return knowledge sources.', 403);
    }
    const actor = resolveActor(req);
    const { decision, feedback } = req.body || {};
    const data = await getOrSeedDomain('knowledge', defaultKnowledgeData);
    const item = data.sources.find((s) => s.id === req.params.id);
    if (!item) return errorResponse(res, 'Knowledge source not found', 404);

    if (decision === 'approve' && item.owner.toLowerCase() === actor.toLowerCase()) {
      return errorResponse(res, 'Independent reviewer required (non-self review).', 400);
    }

    item.status = decision === 'approve' ? 'Approved' : 'Awaiting review';
    item.reviewDecision = decision === 'approve' ? 'Approved' : 'Returned with feedback';
    if (feedback) item.feedback = String(feedback);
    await saveDomain('knowledge', data);
    return successResponse(res, item, 'Knowledge review recorded');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to submit review', 500);
  }
});

crmAiAutomationRouter.post('/automation/knowledge/test', async (_req, res) => {
  try {
    const data = await getOrSeedDomain('knowledge', defaultKnowledgeData);
    return successResponse(res, data.answerTests, 'Answer tests executed');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to run answer tests', 500);
  }
});

// ---------------------------------------------------------------------------
// 102 / 103 — AI Calling & Callbacks + Outbound Campaign (p. 54)
// ---------------------------------------------------------------------------
crmAiAutomationRouter.get('/ai-calling', async (req, res) => {
  try {
    const role = resolveRole(req);
    const data = await getOrSeedDomain('ai_calling', defaultAiCallingData);
    const calls = role === 'staff'
      ? data.calls.filter((c) => c.owner === 'Executive A')
      : data.calls;
    return successResponse(
      res,
      {
        businessNumberConnected: data.businessNumberConnected,
        calls,
        campaigns: role === 'staff' ? [] : data.campaigns,
      },
      'AI calling data retrieved',
    );
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load AI calling data', 500);
  }
});

crmAiAutomationRouter.post('/ai-calling/callbacks', async (req, res) => {
  try {
    const { customer, leadRef, owner, callbackDue } = req.body || {};
    const data = await getOrSeedDomain('ai_calling', defaultAiCallingData);
    const newCall = {
      id: `CALL-${Date.now().toString().slice(-4)}`,
      customer: String(customer || 'Wellness Retreat'),
      leadRef: String(leadRef || 'EN-1043'),
      subtitle: 'Scheduled callback',
      direction: 'Outbound',
      owner: String(owner || 'Executive A'),
      outcome: 'Callback queued',
      nextAction: 'Call in preferred slot',
      duration: '00:00',
      time: 'Scheduled',
      customerRequest: 'Callback requested',
      needsConfirmation: 'Confirm preferred slot',
      callbackDue: String(callbackDue || 'Today / 04:00 PM IST'),
      recordingAccess: 'Available only when permitted',
      approvedFactsUsed: 'Review',
      callbackTaskLinked: 'Linked',
      summaryCorrection: '',
      feedbackNote: '',
      transcript: [],
    };
    data.calls.unshift(newCall);
    await saveDomain('ai_calling', data);
    return successResponse(res, newCall, 'Callback scheduled', 201);
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to schedule callback', 500);
  }
});

crmAiAutomationRouter.get('/ai-calling/campaigns', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Campaign setup is managed by your Manager.', 403);
    }
    const data = await getOrSeedDomain('ai_calling', defaultAiCallingData);
    return successResponse(
      res,
      { businessNumberConnected: data.businessNumberConnected, campaigns: data.campaigns },
      'Calling campaigns retrieved',
    );
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load campaigns', 500);
  }
});

crmAiAutomationRouter.post('/ai-calling/campaigns', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Only Manager or Super Admin can create outbound calling campaigns.', 403);
    }
    const data = await getOrSeedDomain('ai_calling', defaultAiCallingData);
    const { action, ...fields } = req.body || {};
    if (action === 'start' && !data.businessNumberConnected) {
      return errorResponse(res, 'Connect a supported business number before starting the campaign.', 400);
    }
    const campaign = {
      ...data.campaigns[0],
      ...fields,
      id: fields.id || `CAMP-CALL-${Date.now().toString().slice(-3)}`,
      status: action === 'start' ? 'Active' : 'Draft',
    };
    data.campaigns = [campaign, ...data.campaigns.filter((c) => c.id !== campaign.id)];
    await saveDomain('ai_calling', data);
    return successResponse(res, campaign, 'Campaign saved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to save campaign', 500);
  }
});

crmAiAutomationRouter.get('/ai-calling/:id', async (req, res) => {
  try {
    const role = resolveRole(req);
    const data = await getOrSeedDomain('ai_calling', defaultAiCallingData);
    const call = data.calls.find((c) => c.id === req.params.id);
    if (!call) return errorResponse(res, 'Call record not found', 404);
    if (role === 'staff' && call.owner !== 'Executive A') {
      return errorResponse(res, 'You may need access from your Manager to view this call.', 403);
    }
    return successResponse(res, call, 'Call detail retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load call detail', 500);
  }
});

crmAiAutomationRouter.patch('/ai-calling/:id', async (req, res) => {
  try {
    const data = await getOrSeedDomain('ai_calling', defaultAiCallingData);
    const call = data.calls.find((c) => c.id === req.params.id);
    if (!call) return errorResponse(res, 'Call record not found', 404);
    const { summaryCorrection, feedbackNote, approvedFactsUsed, nextAction } = req.body || {};
    if (summaryCorrection !== undefined) call.summaryCorrection = String(summaryCorrection);
    if (feedbackNote !== undefined) call.feedbackNote = String(feedbackNote);
    if (approvedFactsUsed !== undefined) call.approvedFactsUsed = String(approvedFactsUsed);
    if (nextAction !== undefined) call.nextAction = String(nextAction);
    await saveDomain('ai_calling', data);
    return successResponse(res, call, 'Call record updated');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to update call record', 500);
  }
});

// ---------------------------------------------------------------------------
// 104 / 105 — Follow-up Flows & Builder & Test Results (p. 55)
// ---------------------------------------------------------------------------
crmAiAutomationRouter.get('/automation/flows', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Automation journeys require Manager or Super Admin access.', 403);
    }
    const data = await getOrSeedDomain('flows', defaultAutomationFlowsData);
    return successResponse(res, data, 'Follow-up flows retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load follow-up flows', 500);
  }
});

crmAiAutomationRouter.put('/automation/flows/:id', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Staff cannot edit automation flows.', 403);
    }
    const data = await getOrSeedDomain('flows', defaultAutomationFlowsData);
    const idx = data.flows.findIndex((f) => f.id === req.params.id);
    if (idx === -1) return errorResponse(res, 'Flow not found', 404);
    data.flows[idx] = { ...data.flows[idx], ...(req.body || {}) };
    await saveDomain('flows', data);
    return successResponse(res, data.flows[idx], 'Flow draft saved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to save flow', 500);
  }
});

crmAiAutomationRouter.post('/automation/flows/:id/dry-run', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Staff cannot run flow dry tests.', 403);
    }
    const data = await getOrSeedDomain('flows', defaultAutomationFlowsData);
    return successResponse(res, data.testResults, 'Dry run completed (no real delivery)');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to run dry test', 500);
  }
});

// ---------------------------------------------------------------------------
// 106 — Lead Assignment & Response Rules
// ---------------------------------------------------------------------------
crmAiAutomationRouter.get('/automation/assignment-rules', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Assignment rules require Manager or Super Admin access.', 403);
    }
    const data = await getOrSeedDomain('assignment_rules', defaultAssignmentRulesData);
    return successResponse(res, data, 'Assignment rules retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load assignment rules', 500);
  }
});

crmAiAutomationRouter.put('/automation/assignment-rules', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Staff cannot edit assignment rules.', 403);
    }
    const current = await getOrSeedDomain('assignment_rules', defaultAssignmentRulesData);
    const updated = { ...current, ...(req.body || {}) };
    await saveDomain('assignment_rules', updated);
    return successResponse(res, updated, 'Assignment rule draft saved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to save assignment rules', 500);
  }
});

crmAiAutomationRouter.post('/automation/assignment-rules/test', async (_req, res) => {
  try {
    const current = await getOrSeedDomain('assignment_rules', defaultAssignmentRulesData);
    current.lastTestResult = 'No eligible executive available -> routed to Sales duty queue and Manager notified.';
    await saveDomain('assignment_rules', current);
    return successResponse(res, { result: current.lastTestResult }, 'Sample lead tested');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to test sample lead', 500);
  }
});

// ---------------------------------------------------------------------------
// 107 — Automation Alerts / Exceptions & Recovery
// ---------------------------------------------------------------------------
crmAiAutomationRouter.get('/automation/alerts', async (req, res) => {
  try {
    const role = resolveRole(req);
    if (role === 'staff') {
      return errorResponse(res, 'Automation alerts require Manager or Super Admin access.', 403);
    }
    const data = await getOrSeedDomain('alerts', defaultAlertsData);
    const alerts = role === 'manager' ? data.alerts.filter((a) => a.teamScoped) : data.alerts;
    return successResponse(res, alerts, 'Automation alerts retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load automation alerts', 500);
  }
});

crmAiAutomationRouter.post('/automation/alerts/:id/retry', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Staff cannot retry automation alerts.', 403);
    }
    const data = await getOrSeedDomain('alerts', defaultAlertsData);
    const alert = data.alerts.find((a) => a.id === req.params.id);
    if (!alert) return errorResponse(res, 'Alert not found', 404);
    if (alert.status === 'Blocked') {
      return errorResponse(res, 'Blocked alert cannot be retried until underlying issue is resolved.', 400);
    }
    alert.status = 'Recovered';
    alert.retryState = 'Reconciled & retried';
    await saveDomain('alerts', data);
    return successResponse(res, alert, 'Alert retried');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to retry alert', 500);
  }
});

crmAiAutomationRouter.post('/automation/alerts/:id/assign', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Staff cannot assign recovery owners.', 403);
    }
    const owner = String(req.body?.owner || 'Executive B');
    const data = await getOrSeedDomain('alerts', defaultAlertsData);
    const alert = data.alerts.find((a) => a.id === req.params.id);
    if (!alert) return errorResponse(res, 'Alert not found', 404);
    alert.owner = owner;
    await saveDomain('alerts', data);
    return successResponse(res, alert, 'Recovery owner assigned');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to assign recovery owner', 500);
  }
});

// ---------------------------------------------------------------------------
// 108 — Appointments & Demos
// ---------------------------------------------------------------------------
crmAiAutomationRouter.get('/appointments', async (req, res) => {
  try {
    const role = resolveRole(req);
    const data = await getOrSeedDomain('appointments', defaultAppointmentsData);
    const appointments = role === 'staff'
      ? data.appointments.filter((a) => a.assignedHost === 'Executive A')
      : data.appointments;
    return successResponse(
      res,
      {
        availableSlots: data.availableSlots,
        hosts: role === 'staff' ? ['Executive A'] : data.hosts,
        appointments,
      },
      'Appointments retrieved',
    );
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load appointments', 500);
  }
});

crmAiAutomationRouter.post('/appointments', async (req, res) => {
  try {
    const data = await getOrSeedDomain('appointments', defaultAppointmentsData);
    const { action, clientLead, purpose, mode, assignedHost, date, slot, location } = req.body || {};

    // AT15 capacity conflict check when holding/confirming a slot
    if (action === 'hold' && date && slot && assignedHost) {
      const conflict = data.appointments.find(
        (a) => a.date === date && a.slot === slot && a.assignedHost === assignedHost && a.status === 'Confirmed',
      );
      if (conflict) {
        return errorResponse(res, 'Selected slot already has a confirmed booking for this host.', 409);
      }
    }

    const record = {
      id: `APT-${Date.now().toString().slice(-4)}`,
      clientLead: String(clientLead || 'Wellness Retreat / EN-1043'),
      purpose: String(purpose || 'Equipment demo / installation discussion'),
      mode: String(mode || 'Office demo / phone / site visit'),
      assignedHost: String(assignedHost || 'Executive A'),
      date: String(date || '25 Nov 2026'),
      timeZone: 'Asia/Kolkata',
      slot: String(slot || '11:00-11:30 AM IST'),
      location: String(location || 'Approved office / site address'),
      capacityCheck: action === 'hold' ? 'Held / availability verified' : 'Recheck at confirmation',
      customerConfirmation: 'Pending / send eligible request',
      reminder: 'Requested appointment only',
      reschedulePolicy: 'Cancel old reminders; retain history',
      status: action === 'hold' ? 'Held' : 'Saved',
    };
    data.appointments.unshift(record);
    await saveDomain('appointments', data);
    return successResponse(res, record, action === 'hold' ? 'Slot held' : 'Appointment request saved', 201);
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to save appointment', 500);
  }
});

// ---------------------------------------------------------------------------
// 109 — AI Usage & Budget / Team AI Usage + Budget Limits & Fallback (p. 56)
// ---------------------------------------------------------------------------
crmAiAutomationRouter.get('/administration/usage-budget', async (req, res) => {
  try {
    const role = resolveRole(req);
    if (role === 'staff') {
      return errorResponse(res, 'Usage & budget is not available for Staff.', 403);
    }
    const data = await getOrSeedDomain('usage_budget', defaultUsageBudgetData);

    if (role === 'manager') {
      // PDF p. 52: Cost access restricted for Manager
      return successResponse(
        res,
        {
          role: 'manager',
          teamConversations: data.teamConversations,
          teamVoiceMinutes: data.teamVoiceMinutes,
          costAccess: 'Restricted',
          qualityReviews: data.qualityReviews,
          categories: data.categories.map((c) => ({
            category: c.category === 'Chat / message generation' ? 'Conversations' : c.category === 'Voice operation' ? 'Voice minutes' : 'Quality reviews',
            quantity: c.teamQty,
            visibility: c.visibility,
          })),
          budgetSettingsNote: 'Managed by Super Admin',
        },
        'Team AI usage retrieved',
      );
    }

    return successResponse(res, { role: 'superadmin', ...data }, 'AI usage & budget retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load AI usage', 500);
  }
});

crmAiAutomationRouter.get('/administration/usage-budget/limits', async (req, res) => {
  try {
    if (resolveRole(req) !== 'superadmin') {
      return errorResponse(res, 'Budget Limits & Fallback is Super Admin only.', 403);
    }
    const data = await getOrSeedDomain('usage_budget', defaultUsageBudgetData);
    return successResponse(res, data, 'Budget policy retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load budget policy', 500);
  }
});

crmAiAutomationRouter.put('/administration/usage-budget/limits', async (req, res) => {
  try {
    if (resolveRole(req) !== 'superadmin') {
      return errorResponse(res, 'Only Super Admin can edit spending cap.', 403);
    }
    const current = await getOrSeedDomain('usage_budget', defaultUsageBudgetData);
    const updated = { ...current, ...(req.body || {}) };
    await saveDomain('usage_budget', updated);
    return successResponse(res, updated, 'Budget policy saved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to save budget policy', 500);
  }
});

// ---------------------------------------------------------------------------
// 013 — Service & Repeat Business (live MongoDB-backed summary)
// ---------------------------------------------------------------------------
crmAiAutomationRouter.get('/service/repeat-business', async (_req, res) => {
  try {
    const data = await getOrSeedDomain('service_repeat_business', {
      renewalsDue: 4,
      repeatEnquiries: 2,
      amcItems: [
        {
          id: 'AMC-101',
          clientEquipment: 'Healing Centre / Steam generator',
          subtitle: 'AMC enquiry / customer preference',
          serviceDate: '20 Nov 2026',
          nextDue: '20 Dec 2026',
          owner: 'Udit Sharma',
          status: 'Follow-up due',
          type: 'Warranty & AMC',
        },
      ],
      reminders: {
        warranty: 'Check approved order terms',
        visitOwner: 'Udit Sharma / Service',
        amcOutreach: 'Customer permission required',
        repeatPurchase: 'Create a separate opportunity',
      },
    });
    return successResponse(res, data, 'Service & repeat business data retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load service repeat business data', 500);
  }
});

// ---------------------------------------------------------------------------
// 085 / 086 / 093 — Scoped Sales Automation Reports (live MongoDB-backed)
// ---------------------------------------------------------------------------
crmAiAutomationRouter.get('/reports/automation-overview', async (req, res) => {
  try {
    if (resolveRole(req) === 'staff') {
      return errorResponse(res, 'Automation reports require Manager or Super Admin access.', 403);
    }
    const data = await getOrSeedDomain('reports_automation_overview', {
      funnelStages: [
        { stage: 'Captured', count: 100, pct: '-', def: 'Unique opportunities / after replay check', bar: 100 },
        { stage: 'Qualified', count: 40, pct: '40%', def: 'Configured qualification criteria met', bar: 40 },
        { stage: 'Quotation sent', count: 20, pct: '50%', def: 'Approved revision; sent status recorded', bar: 20 },
        { stage: 'Order confirmed', count: 8, pct: '40%', def: 'Configured order checks completed', bar: 8 },
      ],
      sourceRows: [
        { source: 'Google Ads', leads: 40, qualified: 18, orders: 4, spend: 'INR 25,000', value: 'INR 2,50,000' },
        { source: 'Meta Ads', leads: 30, qualified: 12, orders: 2, spend: 'INR 15,000', value: 'INR 1,50,000' },
        { source: 'Website / direct', leads: 20, qualified: 6, orders: 1, spend: 'Not allocated', value: 'INR 60,000' },
        { source: 'Referral', leads: 10, qualified: 4, orders: 1, spend: 'Not allocated', value: 'INR 40,000' },
      ],
      teamRows: [
        { member: 'Executive A', assigned: 12, withinTarget: 11, overdue: 1, reviews: 3, nextAction: 'Review installation handover' },
        { member: 'Executive B', assigned: 8, withinTarget: 7, overdue: 1, reviews: 3, nextAction: 'Confirm centre scope' },
      ],
    });
    return successResponse(res, data, 'Automation reports retrieved');
  } catch (err: any) {
    return errorResponse(res, err.message || 'Failed to load automation reports', 500);
  }
});

export default crmAiAutomationRouter;
