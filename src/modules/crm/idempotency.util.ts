import crypto from 'crypto';
import { CrmRecord } from '../../models/crm-record.model';

export function computePayloadHash(payload: Record<string, unknown>): string {
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

export type IdempotencyClaimResult =
  | { status: 'claimed' }
  | { status: 'replay'; result: Record<string, any>; httpStatus: number }
  | { status: 'conflict'; existing: Record<string, any> }
  | { status: 'in-progress'; existing: Record<string, any> };

export async function claimIdempotency(form: string, key: string | null, payloadHash: string): Promise<IdempotencyClaimResult> {
  if (!key) return { status: 'claimed' };
  const recordKey = `idempotency.${form}.${key}`;
  const now = new Date().toISOString();
  try {
    await CrmRecord.create({
      key: recordKey,
      data: { payloadHash, status: 'processing', createdAt: now, form },
    });
    return { status: 'claimed' };
  } catch (err: any) {
    if (err?.code !== 11000) throw err;
    const existing = (await CrmRecord.findOne({ key: recordKey }).lean()) as any;
    if (!existing) return { status: 'claimed' };
    const data = existing.data || {};
    if (data.status === 'completed' && data.payloadHash === payloadHash) {
      return {
        status: 'replay',
        result: data.result,
        httpStatus: data.httpStatus ?? 201,
      };
    }
    if (data.status === 'completed' && data.payloadHash !== payloadHash) {
      return { status: 'conflict', existing: data };
    }
    return { status: 'in-progress', existing: data };
  }
}

export async function completeIdempotency(
  form: string,
  key: string,
  payloadHash: string,
  result: Record<string, any>,
  httpStatus: number,
): Promise<void> {
  const recordKey = `idempotency.${form}.${key}`;
  await CrmRecord.findOneAndUpdate(
    { key: recordKey },
    {
      $set: {
        data: {
          payloadHash,
          status: 'completed',
          result,
          httpStatus,
          completedAt: new Date().toISOString(),
        },
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: false },
  );
}

export async function releaseIdempotency(form: string, key: string): Promise<void> {
  const recordKey = `idempotency.${form}.${key}`;
  await CrmRecord.findOneAndDelete({ key: recordKey });
}

/** Extracts an idempotency key from the Idempotency-Key header or request body/payload. */
export function readIdempotencyKey(req: { headers?: any; body?: any }): string | null {
  const header = req?.headers?.['idempotency-key'];
  const fromHeader = Array.isArray(header) ? header[0] : header;
  if (fromHeader && String(fromHeader).trim()) return String(fromHeader).trim();

  const body = req?.body || {};
  const candidates = [body?.idempotencyKey, body?.payload?.idempotencyKey];
  for (const candidate of candidates) {
    if (candidate && String(candidate).trim()) return String(candidate).trim();
  }
  return null;
}

function stripIdempotencyKey(payload: Record<string, any>): Record<string, any> {
  if (!payload || typeof payload !== 'object') return payload;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { idempotencyKey: _ignored, ...rest } = payload as Record<string, any>;
  return rest;
}

export type IdempotentOutcome<T> =
  | { ok: true; data: T; replay: boolean }
  | { ok: false; status: number; message: string };

/**
 * Runs a write handler under an idempotency key.
 * - First request: claims the key, runs the handler, stores the result.
 * - Same key + same payload: returns the stored result (replay) without re-running.
 * - Same key + different payload: returns 409 Conflict.
 */
export async function runIdempotent<T extends Record<string, any>>(
  form: string,
  key: string | null,
  payload: Record<string, any>,
  handler: () => Promise<T>,
  httpStatus = 201,
): Promise<IdempotentOutcome<T>> {
  const payloadHash = computePayloadHash(stripIdempotencyKey(payload));
  const claim = await claimIdempotency(form, key, payloadHash);

  if (claim.status === 'replay') {
    return { ok: true, data: claim.result as T, replay: true };
  }
  if (claim.status === 'conflict') {
    return { ok: false, status: 409, message: 'Idempotency key reused with a different payload.' };
  }
  if (claim.status === 'in-progress') {
    return { ok: false, status: 409, message: 'A request with this idempotency key is already being processed.' };
  }

  try {
    const data = await handler();
    if (key) {
      await completeIdempotency(form, key, payloadHash, data as Record<string, any>, httpStatus);
    }
    return { ok: true, data, replay: false };
  } catch (err) {
    if (key) {
      await releaseIdempotency(form, key);
    }
    throw err;
  }
}
