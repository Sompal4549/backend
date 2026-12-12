/**
 * Shilpa Sharma knows the team by name: the leadership as the website's About Us page shows it (admin → Pages & CMS →
 * About Us → Our Team), read at start, every 10 minutes and whenever that section is saved. Until the page is read,
 * the page's own defaults. A team section switched off on the website: she names only the service team (chat.prompt).
 */
import { logger } from "../../utils/logger";
import { aboutUsPage } from "../sitePages/definitions/aboutUs";
import { oneLine } from "../sitePages/sitePages.fields";
import { getPage } from "../sitePages/sitePages.service";

export type TeamMember = { name: string; role?: string; text?: string };

const membersOf = (section?: Record<string, any>): TeamMember[] =>
  section?.isActive === false
    ? []
    : ((section?.items ?? []) as Record<string, string>[])
        .filter((m) => m?.name?.trim())
        .map((m) => ({ name: oneLine(m.name), role: oneLine(m.role || "") || undefined, text: oneLine(m.text || "") || undefined }));

let leaders = membersOf(aboutUsPage.sections.ourTeam?.defaults);
let refreshTimer: NodeJS.Timeout | undefined;

/** The leadership, as the About Us page shows it now */
export const teamLeaders = () => leaders;

/** Reads the About Us page's team again (after it is saved in admin, and every 10 minutes) */
export const refreshTeam = async () => {
  try {
    leaders = membersOf((await getPage("aboutUs")).sections.ourTeam);
  } catch (error) {
    logger.warn(`Shilpa Sharma: couldn't read the About Us team, keeping the last one (${(error as Error).message})`);
  }
};

export const startTeamRefresh = () => {
  void refreshTeam();
  if (refreshTimer) return;
  refreshTimer = setInterval(() => void refreshTeam(), 10 * 60_000);
  refreshTimer.unref();
};
