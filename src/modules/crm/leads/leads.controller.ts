import { Response } from 'express';
import { successResponse } from '../../../utils/api-response';
import { asyncHandler } from '../../../utils/async-handler';
import { leadsService, appendLeadActivity } from './leads.service';

export const getLeadsOverview = asyncHandler(async (req, res: Response) => {
  const role = (req.query.role as string) || (req as any).user?.crmRole || (req as any).user?.role;
  const ownerName = (req.query.owner as string) || (req as any).user?.name;
  const userId = (req as any).user?._id;
  const overview = await leadsService.getOverview({ role, ownerName, userId });
  successResponse(res, overview, 'Leads overview retrieved');
});

export const getLead = asyncHandler(async (req, res: Response) => {
  const lead = await leadsService.getLeadById(req.params.id);
  successResponse(res, lead, 'Lead retrieved');
});

export const createLead = asyncHandler(async (req, res: Response) => {
  const body = req.body || {};
  const name = String(body.name || body.fullName || body.firstName || '').trim();
  const phone = String(body.phone || body.mobile || '').trim();
  const email = String(body.email || '').trim();
  const errors: Record<string, string> = {};
  if (!name) errors.name = 'Contact name is required.';
  if (!phone && !email) errors.mobile = 'Mobile number or email is required.';
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: Object.values(errors)[0],
      fieldErrors: errors,
      errors: Object.values(errors),
      timestamp: new Date().toISOString(),
    });
  }
  const lead = await leadsService.createLead(req.body);
  successResponse(res, lead, 'Lead created', 201);
});

export const updateLead = asyncHandler(async (req, res: Response) => {
  await leadsService.updateLead(req.params.id, req.body);
  successResponse(res, { id: req.params.id }, 'Lead updated');
});

export const deleteLead = asyncHandler(async (req, res: Response) => {
  await leadsService.deleteLead(req.params.id);
  successResponse(res, { id: req.params.id }, 'Lead deleted');
});

export const reassignLead = asyncHandler(async (req, res: Response) => {
  const actor = (req as any).crmActor;
  if (actor?.roleTier === 'user') {
    return res.status(403).json({
      success: false,
      message: 'Staff users cannot reassign lead ownership.',
    });
  }
  const { owner, reason } = req.body;
  if (!owner || !reason) {
    return res.status(400).json({ success: false, message: 'Owner and reason are required.' });
  }
  await leadsService.reassignOwner(req.params.id, {
    owner,
    reason,
    updatedBy: actor?.name || 'Manager',
  });
  successResponse(res, { id: req.params.id, owner }, 'Lead reassigned');
});

export const updateNextAction = asyncHandler(async (req, res: Response) => {
  const actor = (req as any).crmActor;
  const result = await leadsService.updateNextAction(req.params.id, {
    ...req.body,
    updatedBy: actor?.name || 'Executive',
  });
  successResponse(res, result, 'Next sales action updated');
});

export const recordConversation = asyncHandler(async (req, res: Response) => {
  const actor = (req as any).crmActor;
  const result = await leadsService.recordConversationEvent(req.params.id, {
    ...req.body,
    by: actor?.name || req.body?.by || 'Executive',
  });
  successResponse(res, result, 'Conversation updated', 201);
});

export const logLeadActivity = asyncHandler(async (req: any, res: Response) => {
  const actor = (req as any).crmActor;
  await appendLeadActivity(req.params.id, {
    by: req.body.handledBy || req.body.by || actor?.name || 'Executive',
    text: req.body.notes || '',
    channel: req.body.channel || req.body.type || 'Call',
  });
  successResponse(res, { id: req.params.id }, 'Lead activity logged', 201);
});

export const batchImport = asyncHandler(async (req, res: Response) => {
  const result = await leadsService.batchImport(req.body);
  successResponse(res, result, 'Lead import completed', 201);
});

export const getImports = asyncHandler(async (_req, res: Response) => {
  const imports = await leadsService.getImports();
  successResponse(res, imports, 'Lead imports retrieved');
});

export const previewImport = asyncHandler(async (req, res: Response) => {
  const preview = await leadsService.previewImport(req.body);
  successResponse(res, preview, 'Import preview generated');
});

export const getLeadMatches = asyncHandler(async (_req, res: Response) => {
  const matches = await leadsService.getMatches();
  successResponse(res, matches, 'Lead matches retrieved');
});

export const postMatchDecision = asyncHandler(async (req, res: Response) => {
  const { matchId, decision, notes } = req.body;
  const result = await leadsService.recordMatchDecision(matchId, decision, notes);
  successResponse(res, result, 'Match decision recorded');
});
