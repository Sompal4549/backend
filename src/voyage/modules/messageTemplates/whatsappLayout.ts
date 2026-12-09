/*
 * Shared pieces of the designed WhatsApp messages sent through Opus (plain text): the chatbot enquiry, the chatbot callback
 * and the after-call messages, each to the visitor / caller and to the team. Only the Opus wording uses them; the AiSensy
 * templates (their `body` and the order of its values) are not touched.
 */
import { createHash } from "crypto";
import { Admin } from "../../models/Admin.model";
import { memberOfNumber } from "../calling/calling.team";
import { translateTexts } from "../chat/chat.translate";

/** The 24×7 helpline (Call / WhatsApp), as in the messages' wording */
export const HELPLINE = "+91 9654900525";
export const HELPLINE_WHATSAPP = "https://wa.me/919654900525";

/** "1 December 2026 at 10:21 AM IST" */
export const longIndiaDate = (at: Date | string | number) => {
  const d = new Date(at);
  const day = d.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "long", year: "numeric" });
  const time = d.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();
  return `${day} at ${time} IST`;
};

const TITLES = /^(mr|mrs|ms|miss|dr|shri|shree|sri|sh|smt|kumari|late|prof|er|adv|sir|madam)\.?$/i;

/** The first name only ("Manish Kumar Chaudhary" → "Manish", "Dr. Rajesh Kumar" → "Rajesh"); "" when there is none */
export const firstName = (full?: string | null) =>
  String(full || "")
    .trim()
    .split(/\s+/)
    .find((word) => word && !TITLES.test(word)) || "";

/** The language a visitor / caller gets their message in: Hindi (Devanagari) or English; any other language → English */
export type MessageLang = "hi" | "en";
export const langOfChat = (chat?: { language?: string; replyIn?: string } | null): MessageLang =>
  chat?.replyIn ? (/hindi|hinglish/i.test(chat.replyIn) ? "hi" : "en") : chat?.language === "en" ? "en" : "hi";
export const langOfName = (language?: string | null): MessageLang => (/hindi|hinglish/i.test(language || "") ? "hi" : "en");

/** The sentences of the chatbot / callback messages to a visitor, in their language (headings and labels stay English) */
export const visitorText = (lang: MessageLang, bot: string) =>
  lang === "hi"
    ? {
        thanks: "Ensis से जुड़ने के लिए धन्यवाद।",
        callbackThanks: "Ensis से जुड़ने के लिए धन्यवाद। आपका कॉल-बैक अनुरोध दर्ज हो गया है।",
        enquiry: (phone: string) => `आपकी पूछताछ हमें मिल गई है। हमारे मोक्ष साथी जल्द ही आपको ${phone} पर कॉल करेंगे।`,
        callbackNext: "हमारे मोक्ष साथी आपके बताए समय पर, आपकी चुनी हुई भाषा में आपसे संपर्क करने का प्रयास करेंगे।",
        earliest: "जितनी जल्दी हो सके",
        footer: `यह ${bot} की ओर से भेजा गया एक स्वचालित संदेश है। *कृपया इस संदेश का सीधा जवाब न दें।*`,
        // The callback messages (the team's designs, 2 Dec 2026): a callback, and an urgent one
        callbackReceived: "आपका कॉल-बैक अनुरोध हमें मिल गया है। आपने जो जानकारी दी है, वह नीचे है।",
        callbackPlan: "हमारी टीम आपके बताए समय पर ऊपर दिए नंबर पर आपसे संपर्क करने का प्रयास करेगी। अभी कोई सेवा बुकिंग कन्फ़र्म नहीं हुई है।",
        callbackChange: `हमारी टीम से संपर्क के लिए नीचे “WhatsApp पर लिखें” का उपयोग करें। व्यवस्था तुरंत चाहिए तो ${bot} को कॉल करें।`,
        urgentReceived: "आपका अर्जेंट कॉल-बैक अनुरोध हमें मिल गया है।",
        urgentNow: `*अभी मदद चाहिए? सीधे ${bot} को कॉल करें।* कृपया कॉल-बैक या WhatsApp जवाब का इंतज़ार न करें।`,
        urgentPlan: "हमारी टीम बताए गए समय पर ऊपर दिए नंबर पर आपसे संपर्क करने का प्रयास करेगी। उपलब्धता और बुकिंग अभी कन्फ़र्म नहीं हैं।",
        urgentUpdate: "अपना पता या संपर्क नंबर बदलने के लिए “WhatsApp पर लिखें” चुनें।",
        // The sign-off and the two ways to reach us (the buttons of the designs)
        role: "AI सहायक, Ensis",
        callLabel: `${bot} को कॉल करें`,
        callNowLabel: `${bot} को अभी कॉल करें`,
        whatsappLabel: "WhatsApp पर लिखें",
        // The details WhatsApp'd on request (chat.packages): where the talk was, the three product areas' points, the prices
        packageIntro: (where: "phone" | "call" | "chat") =>
          `${where === "phone" ? "फ़ोन" : where === "call" ? "कॉल" : "चैट"} पर हुई बातचीत के अनुसार, आपने जिन प्रोडक्ट्स की जानकारी माँगी थी, उनका विवरण नीचे है।`,
        sammanPoints: ["पंचकर्म ड्रोनी टेबल, स्टीम चैंबर, शिरोधारा स्टैंड और अन्य उपकरण", "बर्मा टीक की ठोस लकड़ी, 5 साल की स्ट्रक्चरल वारंटी"],
        shraddhaPoints: ["स्पा मसाज टेबल, लाउंजर और ट्रॉली", "कंसल्टेशन और रिसेप्शन फर्नीचर", "ज़रूरत के अनुसार कस्टम डिज़ाइन"],
        sankalpPoints: ["आयुर्वेदिक क्लिनिक, वेलनेस सेंटर और अस्पताल का टर्नकी सेटअप", "डिज़ाइन, उपकरण, इंस्टॉलेशन और प्रशिक्षण", "पूरे भारत में डिलीवरी, निर्यात भी"],
        packageCharges:
          "कीमत प्रोडक्ट, मात्रा और डिलीवरी के शहर पर निर्भर करती है। लिखित कोटेशन के लिए नीचे “WhatsApp पर लिखें” दबाकर प्रोडक्ट का नाम और अपना शहर बताइए। प्रोडक्ट्स: https://ensis.in/products",
        packageUrgent: `अगर जानकारी तुरंत चाहिए, *${bot} को कॉल करें।*`,
      }
    : {
        thanks: "Thank you for reaching out to Ensis.",
        callbackThanks: "Thank you for reaching out to Ensis. Your callback request has been noted.",
        enquiry: (phone: string) => `We have received your enquiry. Our Ensis Assistant will call you shortly on ${phone}.`,
        callbackNext: "Our Ensis Assistant will try to reach you at the time you chose, in the language you chose.",
        earliest: "At the earliest",
        footer: `This is an automated update from ${bot}. *Please do not reply to this message directly.*`,
        callbackReceived: "We have received your callback request. Here are the details you shared with us.",
        callbackPlan: "Our team will try to reach you at your preferred time on the number above. No service booking has been confirmed.",
        callbackChange: `Use “Message us on WhatsApp” to contact our team. If you need arrangements urgently, please call ${bot}.`,
        urgentReceived: "We’ve received your urgent callback request.",
        urgentNow: `*Need help now? Call ${bot} directly.* Please don’t wait for a callback or a WhatsApp reply.`,
        urgentPlan: "Our team will try to reach you at the requested time on the number above. Availability and booking are not yet confirmed.",
        urgentUpdate: "To update your address or contact number, select “Message us on WhatsApp”.",
        role: "AI Assistant, Ensis",
        callLabel: `Call ${bot}`,
        callNowLabel: `Call ${bot} Now`,
        whatsappLabel: "Message us on WhatsApp",
        packageIntro: (where: "phone" | "call" | "chat") =>
          `As discussed ${where === "phone" ? "on the phone" : where === "call" ? "on the call" : "in the chat"}, here are the details of the products you asked about.`,
        sammanPoints: ["Panchkarma droni tables, steam chambers, Shirodhara stands and other equipment", "Solid Burma teak wood, 5-year structural warranty"],
        shraddhaPoints: ["Spa massage tables, loungers and trolleys", "Consultation and reception furniture", "Custom designs as needed"],
        sankalpPoints: ["Turnkey setup of Ayurvedic clinics, wellness centres and hospitals", "Design, equipment, installation and training", "Delivery across India, and export"],
        packageCharges:
          "Prices depend on the product, quantity and delivery city. For a written quotation, tap “Message us on WhatsApp” below and tell us the product name and your city. Products: https://ensis.in/products",
        packageUrgent: `If you need information right away, *call ${bot}.*`,
      };

/** "• one\n• two": a package's points as WhatsApp lines */
export const bullets = (points: string[]) => points.map((p) => `• ${p}`).join("\n");

/** A day for a visitor's message: "Thursday, 3 December 2026", in Hindi "गुरुवार, 3 दिसंबर 2026" */
export const visitorDay = (at: Date, lang: MessageLang) =>
  at.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric" });

const DEVANAGARI = /[ऀ-ॿ]/;

/**
 * Free text in a visitor's message (what the call is about, an address, a time they said) in their language: English
 * notes into Hindi (Devanagari) for a Hindi-speaking visitor, Hindi into English for an English-speaking one. As it was
 * when it can't be translated (no OpenAI key, a time-out), so the message always goes.
 */
export const inVisitorLanguage = async (texts: string[], lang: MessageLang): Promise<string[]> => {
  const wrong = texts.map((text, i) => ({ text: String(text || "").trim(), i })).filter(({ text }) => text && (lang === "hi" ? !DEVANAGARI.test(text) : DEVANAGARI.test(text)));
  if (!wrong.length) return texts;
  const all = wrong.map((w) => w.text);
  try {
    const target =
      lang === "hi"
        ? "Hindi (in Devanagari script; keep names of people, places and Ensis's packages as they are said)"
        : "English (translate the meaning, never just write the Hindi sounds in Roman letters: 'अभी' is 'Right now', 'कल सुबह' is 'Tomorrow morning'; keep names of people and places)";
    const key = `wa-visitor-${lang}:${createHash("sha1").update(all.join("\n")).digest("hex")}`;
    const timeUp = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("time-out")), 10000).unref());
    const { texts: done } = await Promise.race([translateTexts(target, all, key), timeUp]);
    const out = [...texts];
    wrong.forEach((w, k) => {
      const t = String(done[k] || "").trim();
      if (t) out[w.i] = t;
    });
    return out;
  } catch {
    return texts;
  }
};

/** How a team number is greeted: "Vijay Ji" when its person is known (Transfer Team, else Users & Roles), else "Team" */
/**
 * Names for team numbers that aren't in the Transfer Team or Users & Roles (.env WHATSAPP_TEAM_NAMES, e.g.
 * "6396497489:Charu Saraswat,8247802033:Teja"): the number's last 10 digits → the name
 */
const namedNumbers = () =>
  new Map(
    String(process.env.WHATSAPP_TEAM_NAMES || "")
      .split(",")
      .map((pair) => pair.split(":"))
      .filter(([num, name]) => num && name)
      .map(([num, name]) => [num.replace(/\D/g, "").slice(-10), name.trim()] as const)
  );

export const teamGreeting = async (number?: string) => {
  const ten = String(number || "").replace(/\D/g, "").slice(-10);
  if (ten.length < 10) return "Team";
  const member = await memberOfNumber(ten).catch(() => null);
  const name =
    namedNumbers().get(ten) ||
    member?.name ||
    (
      await Admin.findOne({ phone: { $regex: `${ten}$` } })
        .select({ name: 1 })
        .lean<{ name?: string } | null>()
        .catch(() => null)
    )?.name;
  const first = firstName(name);
  return first ? `${first} Ji` : "Team";
};

/** A rendered message without the blank lines an empty section leaves behind */
export const tidyMessage = (text: string) =>
  text
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
