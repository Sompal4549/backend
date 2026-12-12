/*
 * AI Calling — the ready-made agents (admin → AI Calling → Voice Agents): the Ensis helpline for incoming calls,
 * and the follow-up for people who filled a form on the website. Added once by themselves when the server starts (so
 * a new database, like the live one, has them too), and again by hand with "Add ready-made agents".
 * Shilpa Sharma's own rules (persona, Hindi style, prices, grief tone, call backs, ending) come first; these add what is
 * special about each kind of call.
 */
import { logger } from "../../utils/logger";
import { CallingSettings } from "../../models/calling/CallingSettings.model";
import { VoiceAgent } from "../../models/calling/VoiceAgent.model";

export const PRESET_AGENTS = [
  {
    preset: "helpline",
    name: "Shilpa Sharma — Ensis Helpline",
    description: "Answers calls to the Ensis number: products, prices, clinic setup, call backs",
    direction: "inbound",
    greeting: "नमस्ते। मैं शिल्पा शर्मा हूँ। एन्सिस की ओर से आपका स्वागत करती हूँ। आपको किस नाम से बुलाऊँ?",
    greetingAgain: "नमस्ते {name} जी, मैं शिल्पा शर्मा, एन्सिस से। आपसे दोबारा बात करके अच्छा लगा। बताइए, आज मैं आपकी क्या सहायता कर सकती हूँ?",
    outboundGreeting: "",
    instructions: "You answer the Ensis phone. Callers ask about Ayurvedic and Panchkarma equipment, spa furniture, prices, quotations, clinic or spa setup, delivery and warranty. Answer from the knowledge, never guess a price, and for a quotation or order connect them to the team or take a call back request. Keep every answer short; ask one question at a time.",
    useAiTraining: true,
    isDefault: true,
  },
  {
    preset: "form-followup",
    name: "Shilpa Sharma — Website Form Follow-up",
    description: "Calls people who filled a form on the website (contact, enquiry, consultancy)",
    direction: "outbound",
    greeting: "",
    greetingAgain: "",
    outboundGreeting: "नमस्ते {name} जी, मैं शिल्पा शर्मा, एन्सिस से बात कर रही हूँ। {purpose} क्या अभी दो मिनट बात हो सकती है?",
    instructions: "You call people who filled a form on the Ensis website. First ask if it is a good time; if not, ask when to call back and end politely. If yes, say in one line what they asked about, answer from the knowledge, and offer a call back from the team for a quotation. Never push.",
    useAiTraining: true,
    isDefault: false,
  },
] as const;

const DEFAULT_PURPOSE = "आपने हमारी वेबसाइट पर जानकारी माँगी थी, उसी के लिए कॉल किया है।";
export const presetPurpose = DEFAULT_PURPOSE;

/** Adds the ready-made agents that aren't there yet; returns how many were added */
export const seedPresetAgents = async (by = "System") => {
  let added = 0;
  const anyDefault = await VoiceAgent.exists({ isDefault: true });
  for (const p of PRESET_AGENTS) {
    if (await VoiceAgent.exists({ preset: p.preset })) continue;
    await VoiceAgent.create({ ...p, documentIds: [], voice: { provider: "chatbot" }, active: true, isDefault: p.isDefault && !anyDefault, createdBy: by, updatedBy: by });
    added++;
  }
  return added;
};

/** On the server's start: the ready-made agents, the first time only (an agent deleted later isn't added back) */
export const seedPresetAgentsOnce = async () => {
  try {
    const settings = await CallingSettings.findOne({ key: "calling" }).select({ agentsSeeded: 1 }).lean<any>();
    if (settings?.agentsSeeded) return;
    const added = await seedPresetAgents();
    await CallingSettings.updateOne({ key: "calling" }, { $set: { agentsSeeded: true } }, { upsert: true });
    if (added) logger.info(`AI Calling: added ${added} ready-made voice agent(s)`);
  } catch (error: any) {
    logger.warn(`AI Calling: couldn't add the ready-made agents: ${error?.message}`);
  }
};
