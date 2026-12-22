import { Request, Response } from 'express';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';
import jwt from 'jsonwebtoken';
import { AppError } from '../../../utils/app-error';
import { config } from '../../../config/app.config';
import { UserModel } from '../../../models/user.model';
import { crmAuthService } from './auth.service';

export const crmAuthController = {
  /** POST /crm/auth/login — password + optional TOTP code. */
  async login(req: Request, res: Response) {
    try {
      const { email, password, totpCode } = req.body;
      const result = await crmAuthService.login(email, password, totpCode);

      if (result.requiresTwoFactor || result.twoFactorSetupRequired) {
        const tempToken =
          result.tempToken ||
          jwt.sign(
            { id: result.admin!.id, role: result.admin!.role, isTemp2FA: true },
            config.jwtAccessSecret,
            { expiresIn: '5m' }
          );
        let qrCode: string | undefined;
        let manualKey: string | undefined;

        try {
          const decoded = tempToken ? (jwt.decode(tempToken) as { id?: string } | null) : null;
          const user = decoded?.id
            ? await UserModel.findById(decoded.id).select('+twoFactorSecret')
            : await UserModel.findOne({ email: (email || '').toLowerCase().trim() }).select('+twoFactorSecret');

          if (user) {
            let secret = user.twoFactorSecret;
            const needsInitialSetup = !secret || !user.twoFactorVerified;
            if (!secret) {
              secret = speakeasy.generateSecret({ length: 20 }).base32;
              user.twoFactorSecret = secret;
              await user.save();
            }
            if (needsInitialSetup) {
              manualKey = secret;
              const label = `Ensis CRM (${user.email})`;
              const issuer = 'Ensis CRM';
              const otpauthUrl = speakeasy.otpauthURL({ secret, label, issuer, encoding: 'base32' });
              qrCode = await qrcode.toDataURL(otpauthUrl, { width: 220, margin: 1 });
            }
          }
        } catch (e: any) {
          console.warn('[CRM Auth] QR generation error:', e?.message);
        }

        return res.status(200).json({
          ok: true,
          challengeId: tempToken,
          tempToken,
          maskedEmail: result.admin?.email || email || 'Authenticator App',
          requiresTwoFactor: true,
          ...(qrCode ? { qrCode, manualKey } : {}),
        });
      }

      return res.status(200).json({
        ok: true,
        token: result.accessToken,
        twoFactorSetupRequired: result.twoFactorSetupRequired,
        user: {
          id: result.admin!.id,
          name: result.admin!.name,
          email: result.admin!.email,
          role:
            result.admin!.role === 'superadmin'
              ? 'Super Admin'
              : (result.admin as any).crmRole || 'Admin',
        },
      });
    } catch (err) {
      const appErr = err instanceof AppError ? err : new AppError(500, 'Internal server error');
      return res.status(appErr.statusCode).json({ ok: false, error: appErr.message });
    }
  },

  /** POST /crm/auth/verify-otp & /crm/auth/verify-2fa — verify authenticator TOTP code. */
  async verifyOtp(req: Request, res: Response) {
    try {
      const challengeId = req.body.challengeId || req.body.tempToken;
      const code = req.body.code || req.body.token;

      if (!challengeId || !code) {
        throw new AppError(400, 'Verification session and authenticator code required');
      }

      const result = await crmAuthService.verify2fa(code, challengeId);

      return res.status(200).json({
        ok: true,
        token: result.accessToken,
        user: {
          id: result.admin!.id,
          name: result.admin!.name,
          email: result.admin!.email,
          role:
            result.admin!.role === 'superadmin'
              ? 'Super Admin'
              : (result.admin as any).crmRole || 'Admin',
        },
      });
    } catch (err) {
      const appErr = err instanceof AppError ? err : new AppError(500, 'Internal server error');
      return res.status(appErr.statusCode).json({ ok: false, error: appErr.message });
    }
  },

  /** GET /crm/users/:userId — re-hydrate the signed-in user. */
  async getUserById(req: Request, res: Response) {
    try {
      const user = await crmAuthService.getUserById(req.params.userId);
      if (!user) return res.status(404).json({ ok: false, error: 'User not found' });
      return res.status(200).json(user);
    } catch (err) {
      const appErr = err instanceof AppError ? err : new AppError(500, 'Internal server error');
      return res.status(appErr.statusCode).json({ ok: false, error: appErr.message });
    }
  },
};
