import { req, section, text, type SectionDef } from "../sitePages.fields";
import { QUICK_ANSWERS } from "../seoStrategy";

/**
 * "Quick answers" under a page's content: short questions with their direct answer first (the keyword strategy's
 * AEO rules), written to the page as plain HTML and as FAQPage schema by the website (components/seo/QuickAnswers).
 * Pages & CMS → <page> → Quick answers: edit, add (up to 8) or switch off.
 */
export const quickAnswersSection = (pageKey: string): SectionDef | null => {
  const items = QUICK_ANSWERS[pageKey];
  if (!items?.length) return null;
  return section({
    name: "Quick Answers",
    fields: { title: text(80) },
    items: { label: "Questions & Answers", addLabel: "Add Question", max: 8, fields: { question: req(200), answer: req(1200) } },
    defaults: { title: "Quick answers", items: items.map((i) => ({ question: i.question, answer: i.answer })) },
  });
};
