import dotenv from 'dotenv';
import path from 'path';
import { WhatsAppLog } from '../models/WhatsAppLog';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export type WhatsAppOtpContext =
  | 'CONTACT'
  | 'BUYER';

const allowedContexts: WhatsAppOtpContext[] = [
  'CONTACT',
  'BUYER',
];

const contextLabels: Record<WhatsAppOtpContext, string> = {
  CONTACT: 'contact verification',
  BUYER: 'buyer verification',
};

const timeoutMs = 15000;

const normalizeMobile = (mobile: string): string => {
  const digits = String(mobile || '').replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
};

const buildOtpMessage = (
  otp: string,
  context: WhatsAppOtpContext,
  name: string | null
): string => {
  const displayName = name || "Valued User";

  return `Hello ${displayName},

Thank you for choosing Ensis - Premium Panchkarma & Wellness Spaces.

*Your One-Time Password (OTP) for ${contextLabels[context]} is: ${otp}*

This code is valid for 5 minutes and should be used only by you. For security reasons, please do not share this OTP with anyone.

If you did not request this verification, please ignore this message.

— Team Ensis`;
};

const readResponseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text().catch(() => '');
  if (!text) return '';
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const logWhatsAppAttempt = async (
  recipient: string,
  message: string,
  name: string | null,
  status: 'success' | 'failed',
  error?: string
) => {
  try {
    await WhatsAppLog.create({
      recipient,
      message,
      name: name || undefined,
      status,
      error,
    });
  } catch (logError) {
    console.error('Failed to write WhatsAppLog:', (logError as Error).message);
  }
};

const sendViaOpus = async (mobile: string, msg: string, name: string | null) => {
  const formattedMobile = normalizeMobile(mobile);
  const apiKeyExists = Boolean(process.env.OPUS_API_KEY);

  console.info('OPUS_API_KEY exists:', apiKeyExists);
  console.info('Formatted WhatsApp mobile:', formattedMobile);

  if (process.env.WHATSAPP_PROVIDER === 'console') {
    console.log('--------------------------------------------------');
    console.log('WHATSAPP MESSAGE (CONSOLE MODE)');
    console.log(`TO: ${formattedMobile}`);
    console.log(`MESSAGE: ${msg}`);
    console.log('--------------------------------------------------');
    return { success: true, data: { status: 200, body: 'Logged to console' } };
  }

  if (!apiKeyExists) {
    const error = 'OPUS_API_KEY is missing';
    await logWhatsAppAttempt(formattedMobile, msg, name, 'failed', error);
    return { success: false, error };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `https://api.opustechnology.in/wapp/v2/api/send?apikey=${process.env.OPUS_API_KEY}&mobile=${formattedMobile}&msg=${encodeURIComponent(msg)}`;
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
    });
    const body = await readResponseBody(response);
    console.info('OPUS response status:', response.status);
    console.info('OPUS response body:', body);

    const data = { status: response.status, body };
    if (!response.ok) {
      const error = `OPUS request failed with status ${response.status}`;
      await logWhatsAppAttempt(formattedMobile, msg, name, 'failed', error);
      return { success: false, error };
    }

    await logWhatsAppAttempt(formattedMobile, msg, name, 'success');
    return { success: true, data };
  } catch (error) {
    const message = error instanceof Error && error.name === 'AbortError' ? 'OPUS request timed out' : (error as Error).message;
    console.error('OPUS WhatsApp error:', message);
    await logWhatsAppAttempt(formattedMobile, msg, name, 'failed', message);
    return { success: false, error: message };
  } finally {
    clearTimeout(timeout);
  }
};

export const sendWhatsAppOTP = async (
  mobile: string,
  otp: string,
  context: WhatsAppOtpContext = 'CONTACT',
  name: string | null = null
) => {
  const safeContext = allowedContexts.includes(context) ? context : 'CONTACT';
  const msg = buildOtpMessage(otp, safeContext, name);
  return sendViaOpus(mobile, msg, name);
};

export const sendWhatsAppMessage = async (mobile: string, msg: string, name: string | null = null) => {
  return sendViaOpus(mobile, msg, name);
};

/** Sends an approved AiSensy API campaign, falling back to the rendered Opus message. */
export const sendWhatsAppTemplateMessage = async (
  mobile: string,
  campaignName: string,
  templateParams: string[],
  fallbackMessage: string,
  name: string | null = null
) => {
  const formattedMobile = normalizeMobile(mobile);
  const apiKey = process.env.AISENSY_API_KEY;
  if (apiKey) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch('https://backend.aisensy.com/campaign/t1/api/v2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          apiKey,
          campaignName,
          destination: formattedMobile,
          userName: name || 'Customer',
          source: 'Ensis CRM',
          templateParams,
          media: {},
          tags: [],
          attributes: {},
        }),
      });
      const body = await readResponseBody(response);
      if (response.ok) {
        await logWhatsAppAttempt(formattedMobile, fallbackMessage, name, 'success');
        return { success: true, provider: 'aisensy', data: { status: response.status, body } };
      }
      console.warn('AiSensy template send failed; trying Opus fallback.');
    } catch (error) {
      const message = error instanceof Error && error.name === 'AbortError' ? 'AiSensy request timed out' : (error as Error).message;
      console.warn('AiSensy template send failed; trying Opus fallback:', message);
    } finally {
      clearTimeout(timeout);
    }
  }

  const fallback = await sendViaOpus(formattedMobile, fallbackMessage, name);
  return { ...fallback, provider: 'opus' };
};
