import { Router } from 'express';
import Settings from '../models/settings.model';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';
import { asyncHandler } from '../utils/async-handler';
import { config } from '../config/app.config';

export const apiLimitsRouter = Router();

const defaults = { maxMessages: config.otpResendLimit, windowMinutes: config.otpResendWindowMinutes };

apiLimitsRouter.get('/admin', authMiddleware, adminMiddleware, asyncHandler(async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.status(200).json({
    success: true,
    data: {
      rules: [],
      stats: { blockedNow: 0, blocks30d: 0, attemptsToday: 0, ips7d: 0, protectedOn: 0, protectedTotal: 0 },
      blocks: [],
    },
  });
}));

apiLimitsRouter.get('/admin/whatsapp-otp', authMiddleware, adminMiddleware, asyncHandler(async (_req, res) => {
  const settings = await Settings.findOne({ website: 'ensis' }).select('data.whatsappOtpRateLimit').lean<{ data?: { whatsappOtpRateLimit?: typeof defaults } }>();
  const configured = settings?.data?.whatsappOtpRateLimit;
  res.set('Cache-Control', 'no-store');
  res.status(200).json({ success: true, data: { maxMessages: configured?.maxMessages ?? defaults.maxMessages, windowMinutes: configured?.windowMinutes ?? defaults.windowMinutes } });
}));

apiLimitsRouter.put('/admin/whatsapp-otp', authMiddleware, adminMiddleware, asyncHandler(async (req, res) => {
  const { maxMessages, windowMinutes } = req.body ?? {};
  if (!Number.isInteger(maxMessages) || maxMessages < 1 || maxMessages > 1000) {
    res.status(400).json({ success: false, message: 'Messages must be a whole number from 1 to 1000.' });
    return;
  }
  if (!Number.isInteger(windowMinutes) || windowMinutes < 1 || windowMinutes > 1440) {
    res.status(400).json({ success: false, message: 'Minutes must be a whole number from 1 to 1440.' });
    return;
  }

  const settings = await Settings.findOne({ website: 'ensis' });
  if (settings) {
    settings.data = { ...(settings.data ?? {}), whatsappOtpRateLimit: { maxMessages, windowMinutes } };
    settings.markModified('data');
    await settings.save();
  } else {
    await Settings.create({ website: 'ensis', data: { whatsappOtpRateLimit: { maxMessages, windowMinutes } } });
  }
  res.set('Cache-Control', 'no-store');
  res.status(200).json({ success: true, data: { maxMessages, windowMinutes }, message: 'WhatsApp OTP limit saved.' });
}));
