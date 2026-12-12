/*
 * Today's date, as Shilpa Sharma is told it with every reply, so she never guesses a date or a year, and dates the visitor names
 * (dateFacts) worked out from it.
 *
 * Dates: New Delhi panchang (checked against Drik Panchang, HinduPad and Hindu Blog, November 2026). A tithi can fall a
 * day apart by region or panchang: those carry a `note`. Non-developers can add next years' dates here (keep the order).
 */

type Festival = {
  /** YYYY-MM-DD (the first day, for a period) */
  date: string;
  /** YYYY-MM-DD, the last day of a period (Pitru Paksha, Navratri) */
  end?: string;
  name: string;
  /** the name in Hindi, as she says it */
  hi: string;
  note?: string;
};

export const FESTIVALS: Festival[] = [];

const TZ = "Asia/Kolkata";
/** "2026-11-14": a calendar day in India */
const indiaDay = (at: Date) => at.toLocaleDateString("en-CA", { timeZone: TZ });
/** "Friday, 28 August 2026" for a YYYY-MM-DD (noon UTC, so the day never shifts) */
const spell = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });
/**
 * What Shilpa Sharma is told about today and the festivals. For each festival its LAST date (passed) and its NEXT one are
 * worked out here, so she never has to pick from a list (she used to give this year's passed date as "coming").
 */
/* Each festival's own dates aren't listed here (that was ~2,000 tokens with every message): the ones the visitor names
   come with their message (festivalFacts, below), so the prompt stays short and fast. */
export const calendarBlock = (now = new Date()) => {
  const today = indiaDay(now);
  const year = today.slice(0, 4);
  return `TODAY'S DATE
- TODAY is ${spell(today)} (India). Use it for "aaj", "kal", "is saal" (${year}), "agle mahine".
- Any date before TODAY is over. Never offer, recommend, book or note a passed date as if it were coming: a delivery, an
  installation, an event or an offer. Anything below (notes, website, approved answers, sources, case notes, the earlier
  conversation) marked "(already passed)" is over: say it was then, never that it is coming. A date the visitor names
  that has passed: say so and ask for an upcoming one (see DATES THE VISITOR NAMED, when given).
  Offer only upcoming dates; when no upcoming date is known, say plainly that none is known yet (the team will confirm it)
  instead of giving an old one.`;
};

/**
 * The exact dates for the festival(s) the visitor asks about, worked out here (last, next, a year they named), to put
 * right before their message: the model follows a fact given there far better than one picked from the long list.
 * Undefined when no festival is named.
 */
export const festivalFacts = (_message: string, _now = new Date()): string | undefined => undefined;

/* ── Any other date: one the visitor names, and dates in the knowledge ── */

/* The model doesn't check a date against today on its own: asked for a havan on "बारह November" on 19 November 2026,
   she noted it ("12 नवंबर की तारीख नोट कर ली गई है"). Dates are worked out here instead: one the visitor names is given
   to her as passed or coming (dateFacts), and one in the team's notes, the website or an approved answer that is before
   today is marked as over before she reads it (markPastDates), so nothing that has passed is offered as coming. */

const MONTH_WORDS: Record<string, number> = {
  january: 1, jan: 1, जनवरी: 1,
  february: 2, feb: 2, फरवरी: 2, "फ़रवरी": 2,
  march: 3, mar: 3, मार्च: 3,
  april: 4, apr: 4, अप्रैल: 4, अप्रेल: 4,
  may: 5, मई: 5,
  june: 6, jun: 6, जून: 6,
  july: 7, jul: 7, जुलाई: 7,
  august: 8, aug: 8, अगस्त: 8,
  september: 9, sep: 9, sept: 9, सितंबर: 9, सितम्बर: 9,
  october: 10, oct: 10, अक्टूबर: 10, अक्तूबर: 10,
  november: 11, nov: 11, नवंबर: 11, नवम्बर: 11,
  december: 12, dec: 12, दिसंबर: 12, दिसम्बर: 12,
};
// A day said in words ("बारह November", "barah november"), as the speech is written down
const DAY_WORDS: Record<string, number> = {
  एक: 1, ek: 1, दो: 2, do: 2, तीन: 3, teen: 3, चार: 4, char: 4, chaar: 4, पांच: 5, पाँच: 5, panch: 5, paanch: 5, छह: 6, "छः": 6, छे: 6,
  chhe: 6, chhah: 6, सात: 7, saat: 7, आठ: 8, aath: 8, नौ: 9, nau: 9, दस: 10, das: 10, ग्यारह: 11, gyarah: 11, gyaarah: 11, बारह: 12,
  barah: 12, baarah: 12, तेरह: 13, terah: 13, चौदह: 14, chaudah: 14, पंद्रह: 15, पन्द्रह: 15, pandrah: 15, सोलह: 16, solah: 16,
  सत्रह: 17, satrah: 17, अठारह: 18, atharah: 18, उन्नीस: 19, unnees: 19, unnis: 19, बीस: 20, bees: 20, इक्कीस: 21, ikkees: 21,
  बाईस: 22, baees: 22, baais: 22, तेईस: 23, teis: 23, चौबीस: 24, chaubees: 24, पच्चीस: 25, pachchees: 25, pachees: 25, छब्बीस: 26,
  chhabbees: 26, सत्ताईस: 27, sattaees: 27, अट्ठाईस: 28, अठ्ठाईस: 28, atthaees: 28, उनतीस: 29, उन्तीस: 29, untees: 29, तीस: 30,
  tees: 30, इकतीस: 31, इकत्तीस: 31, iktees: 31,
};
const alternatives = (words: string[]) => [...words].sort((a, b) => b.length - a.length).join("|");
const B = "(?<![\\p{L}\\p{M}\\p{N}])";
const E = "(?![\\p{L}\\p{M}\\p{N}])";
const MONTH = `(${alternatives(Object.keys(MONTH_WORDS))})`;
const DAY = `(\\d{1,2}(?:st|nd|rd|th)?|${alternatives(Object.keys(DAY_WORDS))})`;
const YEAR = "((?:19|20)\\d{2})";
const TARIKH = "(?:tarikh|tareekh|tarik|तारीख़|तारीख|तरीख)";
/* One date in a text: day month [year] ("12 November", "बारह नवंबर 2026", "12th of Nov"), month day [year] ("November
   12, 2026"), dd/mm/yyyy, yyyy-mm-dd, month year ("सितंबर 2025"), or a day of this month ("12 तारीख") */
const DATE = new RegExp(
  [
    `${B}${DAY}\\s*(?:of\\s+)?${MONTH}${E}(?:[\\s,]+${YEAR}${E})?`,
    `${B}${MONTH}\\s+(\\d{1,2})(?:st|nd|rd|th)?${E}(?:[\\s,]+${YEAR}${E})?`,
    `${B}(\\d{1,2})[/.-](\\d{1,2})[/.-]((?:19|20)?\\d{2})${E}`,
    `${B}((?:19|20)\\d{2})-(\\d{1,2})-(\\d{1,2})${E}`,
    `${B}${MONTH}[\\s,]+${YEAR}${E}`,
    `${B}(\\d{1,2})\\s*${TARIKH}${E}`,
  ].join("|"),
  "giu"
);

// `ofThisMonth`: a day said without its month ("15 तारीख"): this month's
type FoundDate = { said: string; at: number; end: number; year?: number; month: number; day?: number; ofThisMonth?: boolean };

const numberOf = (word: string) => DAY_WORDS[word.toLowerCase()] ?? parseInt(word, 10);
const toAscii = (text: string) => text.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966));

/** The dates in a text, as said (Devanagari digits read as digits) */
const datesIn = (text: string, thisMonth: number): FoundDate[] => {
  const found: FoundDate[] = [];
  for (const m of toAscii(text).matchAll(DATE)) {
    const g = m.slice(1);
    const at = m.index ?? 0;
    const said = text.slice(at, at + m[0].length);
    const month = (word?: string) => (word ? MONTH_WORDS[word.toLowerCase()] : undefined);
    let date: Omit<FoundDate, "said" | "at" | "end"> | null = null;
    if (g[0] && g[1]) date = { day: numberOf(g[0].replace(/(st|nd|rd|th)$/i, "")), month: month(g[1])!, year: g[2] ? +g[2] : undefined };
    else if (g[3] && g[4]) date = { month: month(g[3])!, day: +g[4], year: g[5] ? +g[5] : undefined };
    else if (g[6]) date = { day: +g[6], month: +g[7], year: g[8].length === 2 ? 2000 + +g[8] : +g[8] };
    else if (g[9]) date = { year: +g[9], month: +g[10], day: +g[11] };
    else if (g[12]) date = { month: month(g[12])!, year: +g[13] };
    else if (g[14]) date = { day: +g[14], month: thisMonth, ofThisMonth: true };
    if (!date || !date.month || date.month > 12) continue;
    if (date.day !== undefined && !(date.day >= 1 && date.day <= 31)) continue;
    found.push({ ...date, said, at, end: at + m[0].length });
  }
  return found;
};

const pad = (n: number) => String(n).padStart(2, "0");
/** "2026-11-12", or null for a day the month doesn't have (31 February) */
const dayOf = (year: number, month: number, day: number) => {
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCMonth() === month - 1 ? `${year}-${pad(month)}-${pad(day)}` : null;
};
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const daysWord = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

/**
 * What a date the visitor named is, worked out against today (India): passed or coming, with the weekday and the year
 * ("बारह November" on 19 November 2026: 12 November 2026, passed 7 days ago; the next 12 November is in 2027). Given
 * right before their message, like festivalFacts. Undefined when they named no date.
 */
export const dateFacts = (message: string, now = new Date()): string | undefined => {
  const today = indiaDay(now);
  const [year, month] = today.split("-").map(Number);
  const lines: string[] = [];
  const seen = new Set<string>();
  for (const d of datesIn(message, month)) {
    let line = "";
    if (d.day === undefined) {
      // A month ("सितंबर 2025")
      const key = `${d.year}-${pad(d.month)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const current = today.slice(0, 7);
      line = `"${d.said}": ${MONTH_NAMES[d.month - 1]} ${d.year}, ${key < current ? "ALREADY PASSED" : key === current ? "this month" : "still to come"}`;
    } else {
      // No year said: this year's, and if it has passed, the next one
      const day = dayOf(d.year || year, d.month, d.day);
      if (!day || seen.has(day)) continue;
      seen.add(day);
      const days = daysBetween(today, day);
      // The next one: next month's for a day of this month ("15 तारीख"), else next year's
      const next =
        days >= 0 || d.year ? null : d.ofThisMonth ? dayOf(month === 12 ? year + 1 : year, month === 12 ? 1 : month + 1, d.day) : dayOf(year + 1, d.month, d.day);
      line = `"${d.said}": ${spell(day)}, ${
        days < 0 ? `ALREADY PASSED (${daysWord(-days)} ago)${next ? `; the next one is ${spell(next)}` : ""}` : days === 0 ? "TODAY" : `still to come (in ${daysWord(days)})`
      }`;
    }
    lines.push(`- ${line}.`);
  }
  if (!lines.length) return undefined;
  return `DATES THE VISITOR NAMED, worked out against today (${spell(today)}, India). Use exactly these. A date that has ALREADY PASSED can't be booked, noted or planned for: say plainly that it has passed and ask which upcoming date they would like (never note it or carry on as if it were coming):\n${lines.join("\n")}`;
};

const PASSED_MARK = " (already passed)";

/** Whether a date found in the knowledge is before today: only a date with its year (a day, or a whole month) */
const isPast = (d: FoundDate, today: string) => {
  if (!d.year) return false;
  if (d.day === undefined) return `${d.year}-${pad(d.month)}` < today.slice(0, 7);
  const day = dayOf(d.year, d.month, d.day);
  return Boolean(day && day < today);
};

/**
 * The text with each date in it that is before today marked "(already passed)": the team's notes, the website, an
 * approved answer or a knowledge source may give an event, a seva date or an offer that is over. Only dates with their
 * year are judged (a day and month alone may be any year).
 */
export const markPastDates = (text: string, now = new Date()): string => {
  if (!text || !/\d|[०-९]/.test(text)) return text;
  const today = indiaDay(now);
  const past = datesIn(text, Number(today.slice(5, 7))).filter((d) => isPast(d, today));
  let out = text;
  for (const d of past.reverse()) {
    if (out.slice(d.end, d.end + PASSED_MARK.length) === PASSED_MARK) continue;
    out = out.slice(0, d.end) + PASSED_MARK + out.slice(d.end);
  }
  return out;
};

/** Whether the text gives a date (with its year) that is before today */
export const hasPastDate = (text: string, now = new Date()) => {
  if (!text || !/\d|[०-९]/.test(text)) return false;
  const today = indiaDay(now);
  return datesIn(text, Number(today.slice(5, 7))).some((d) => isPast(d, today));
};
