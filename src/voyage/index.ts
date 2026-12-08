/**
 * The Moksha Voyage chatbot (Swati), AI Calling and WhatsApp / email message templates, copied as they are from the
 * Moksha Voyage backend (src/voyage mirrors its src/ folder). This file is the only place Ensis plugs them in:
 *   mountVoyage(app)        — their routes on /api and /api/v1 (as in Moksha Voyage), before the Ensis routes
 *   startVoyage(httpServer) — their background jobs and the voice-call WebSockets, once the database is connected
 */
import express, { type Express, type NextFunction, type Request, type Response, Router } from "express";
import type { Server } from "http";
import path from "path";
import { env } from "./config/env";
import { logger } from "./utils/logger";
import { errorHandler } from "./middlewares/errorHandler.middleware";
import chatRouter from "./modules/chat/chat.routes";
import chatbotRouter from "./modules/chatbot/chatbot.routes";
import callingRouter from "./modules/calling/calling.routes";
import messageTemplatesRouter from "./modules/messageTemplates/messageTemplates.routes";
import { startEnquirySweep } from "./modules/chat/enquiryRouting.service";
import { startWebsiteSchedule } from "./modules/chat/chat.website";
import { warmPassages } from "./modules/chat/chat.training";
import { warmPreBooking } from "./modules/chat/chat.preBooking";
import { startTeamRefresh } from "./modules/chat/chat.team";
import { attachCallSocket } from "./modules/chat/chat.pipeline";
import { attachPhoneSocket } from "./modules/calling/calling.bridge";
import { startCampaignWorker } from "./modules/calling/calling.campaigns";
import { startRecordingSweep } from "./modules/calling/calling.settings";
import { seedPresetAgentsOnce } from "./modules/calling/calling.presets";
import { startCallbackSweep } from "./modules/chat/chat.callback";
import { warmEnsisFacts } from "./modules/chat/chat.ensis";
import { startSiteSettingsRefresh } from "./modules/chatbot/chatbot.runtime";

type Handler = ((req: Request, res: Response, next: NextFunction) => unknown) & { __voyageWrapped?: boolean };
type Layer = { handle: Handler; route?: { stack: Layer[] } };

/**
 * Moksha Voyage runs on Express 5, which sends an async handler's rejected promise to the error handler; Ensis runs on
 * Express 4, which does not. Every handler of these routers is wrapped so a rejection reaches next(err) as before.
 * Requests that reach one of their routes are marked, so only their errors get Moksha Voyage's error response.
 */
function wrapLayer(layer: Layer, markRoute: boolean): void {
  const fn = layer.handle;
  if (typeof fn !== "function" || fn.length === 4 || fn.__voyageWrapped) return;
  const wrapped: Handler = function (req, res, next) {
    if (markRoute) (req as unknown as { __voyage?: boolean }).__voyage = true;
    const result = fn(req, res, next) as { then?: unknown; catch?: (cb: (err: unknown) => void) => void } | undefined;
    if (result && typeof result.then === "function" && typeof result.catch === "function") result.catch(next);
  };
  wrapped.__voyageWrapped = true;
  layer.handle = wrapped;
}

function wrapRouter(router: { stack?: Layer[] }): void {
  for (const layer of router.stack ?? []) {
    if (layer.route) layer.route.stack.forEach((l) => wrapLayer(l, true));
    else if ((layer.handle as unknown as { stack?: Layer[] }).stack) wrapRouter(layer.handle as unknown as { stack: Layer[] });
    else wrapLayer(layer, false);
  }
}

const allowCrossOrigin = (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  next();
};

// Strips MongoDB operator keys from request bodies (as Moksha Voyage's app.ts does)
const sanitize = (obj: unknown): unknown => {
  if (obj && typeof obj === "object" && !Array.isArray(obj)) {
    const clean: Record<string, unknown> = {};
    for (const key of Object.keys(obj as Record<string, unknown>)) {
      if (!key.startsWith("$")) clean[key] = sanitize((obj as Record<string, unknown>)[key]);
    }
    return clean;
  }
  if (Array.isArray(obj)) return obj.map(sanitize);
  return obj;
};

export function mountVoyage(app: Express): void {
  // The chatbot spends OpenAI credits, so only the website's own origins (ALLOWED_ORIGINS) may call it from a browser
  const chatOrigins = env.ALLOWED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean);
  app.use(["/api/chat", "/api/v1/chat"], (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && chatOrigins.length > 0 && !chatOrigins.includes(origin)) {
      res.status(403).json({ success: false, message: "Origin not allowed" });
      return;
    }
    next();
  });

  // Files the team sends in a live chat (public/uploads/chat) and the pictures of the visitor emails
  app.use("/uploads", allowCrossOrigin, express.static(path.join(process.cwd(), "public", "uploads")));
  app.use("/email-assets/visitor", allowCrossOrigin, express.static(path.join(process.cwd(), "assets", "email", "visitor")));

  const router = Router();
  router.use((req, _res, next) => {
    if (req.body) req.body = sanitize(req.body);
    next();
  });
  router.use("/", chatRouter);
  router.use("/", chatbotRouter);
  router.use("/", callingRouter);
  router.use("/admin/message-templates", messageTemplatesRouter);
  wrapRouter(router as unknown as { stack: Layer[] });
  router.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    if (!(req as unknown as { __voyage?: boolean }).__voyage) return next(err);
    errorHandler(err, req, res, next);
  });

  app.use("/api", router);
  app.use("/api/v1", router);
}

export async function startVoyage(server: Server): Promise<void> {
  // Notification Settings: reassign / report enquiries not answered in time
  startEnquirySweep();
  // Swati's callbacks left halfway (no OTP / time / language yet): sent to the team with what is known
  startCallbackSweep();
  // Admin → Chatbot Settings (voice, call limits, OTP…): read now and every minute
  startSiteSettingsRefresh();
  // The website read by itself, daily (admin → AI Training → Website)
  startWebsiteSchedule();
  // The AI Training passages, loaded now: the first question in a chat or call doesn't wait for them
  warmPassages();
  // The Pre-Booking Master's passages (made once, then kept in the database), so no reply waits for them
  warmPreBooking();
  // Ensis products, prices, solutions and FAQs, read now for the first question
  warmEnsisFacts();
  // The team Swati names when asked: the About Us page's, read now and every 10 minutes
  startTeamRefresh();
  // AI Calling → Voice Agents: the ready-made agents (helpline, website form follow-up), on a new database once
  await seedPresetAgentsOnce().catch((err: Error) => logger.warn(`Voice agents seed skipped: ${err.message}`));
  // AI Calling → Bulk Calling: Swati calls the running lists' numbers, within their calling hours
  startCampaignWorker();
  // AI Calling → Calling Settings: recordings older than the retention period are deleted (Plivo too)
  startRecordingSweep();

  // Swati's spoken call over a WebSocket (Deepgram hears, OpenAI thinks, Sarvam speaks), and phone calls (Plivo)
  attachCallSocket(server);
  attachPhoneSocket(server);
}
