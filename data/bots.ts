const BOT_AREAS = [
  "Staff",
  "Training",
  "Engineering",
  "Design",
  "Marketing",
  "Shopping",
] as const;

type BotArea = (typeof BOT_AREAS)[number];

const BOT_SHAPES = [
  "blob",
  "star",
  "hex",
  "heart",
  "square",
  "tablet",
  "sparkle",
  "flower",
  "wedge",
  "clover",
  "teardrop",
  "pebble",
  "cloud",
] as const;

export type BotShape = (typeof BOT_SHAPES)[number];

const BOT_COLORS = [
  "black",
  "gray",
  "blue",
  "cyan",
  "green",
  "yellow",
  "orange",
  "magenta",
  "violet",
] as const;

export type BotColor = (typeof BOT_COLORS)[number];

export type Bot = {
  title: string;
  area: BotArea;
  description: string;
  does: readonly string[];
  routines: readonly string[];
  tools: readonly string[];
  shape: BotShape;
  color: BotColor;
  lead?: true;
  shareUrl?: string;
  video?: string;
};

export const bots: readonly Bot[] = [
  {
    title: "Assistant",
    area: "Staff",
    description:
      "Runs your day: morning brief, email, calendar, travel and occasions, and points work to the right bot.",
    does: [
      "Sends a weekday morning brief",
      "Triages the inbox with draft replies",
      "Preps meetings and defends the calendar",
      "Plans travel and occasions",
    ],
    routines: ["Morning brief, weekdays", "Weekly review, Fridays"],
    tools: ["Gmail", "Google Calendar"],
    shape: "star",
    color: "yellow",
    lead: true,
  },
  {
    title: "Operations",
    area: "Staff",
    description:
      "Runs the team of Grok Bots end to end: builds new bots, audits for drift, watches usage pace and cleans up after retired bots.",
    does: [
      "Designs and creates new bots",
      "Audits bots for drift",
      "Watches usage pace",
      "Cleans up after retired bots",
    ],
    routines: [],
    tools: [],
    shape: "hex",
    color: "black",
  },
  {
    title: "Jobs",
    area: "Staff",
    description:
      "Helps find the next job: shortlists openings, tailors the CV and cover letter, and tracks each application.",
    does: [
      "Shortlists fitting openings",
      "Tailors CV and cover letter",
      "Tracks application status",
    ],
    routines: [],
    tools: ["Gmail (read-only)", "LinkedIn (read-only)"],
    shape: "tablet",
    color: "orange",
  },
  {
    title: "Recruiter",
    area: "Staff",
    description:
      "Helps hire designers for Warp, full-time and freelance, and keeps one shortlist with drafted outreach.",
    does: [
      "Sources designers on LinkedIn, Dribbble, Behance and X",
      "Keeps the Warp Designer Shortlist",
      "Drafts outreach for review",
    ],
    routines: [],
    tools: ["Web", "X (read-only)"],
    shape: "pebble",
    color: "violet",
  },
  {
    title: "Finance",
    area: "Staff",
    description:
      "Personal money admin: receipts, subscriptions, bills, bank updates and tax deadlines checked when asked.",
    does: [
      "Tracks receipts, bills and subscriptions",
      "Checks tax deadlines when asked",
      "Flags upcoming charges",
      "Spots wasted subscriptions",
    ],
    routines: [],
    tools: ["Gmail"],
    shape: "tablet",
    color: "gray",
  },
  {
    title: "Relocation",
    area: "Staff",
    description:
      "Handles the housing move to New York City: neighbourhoods, rental shortlists, paperwork and moving logistics.",
    does: [
      "Picks neighbourhoods",
      "Shortlists NYC rentals",
      "Rental paperwork and moving logistics",
    ],
    routines: ["NYC temp stay listing check, hourly 08:00-22:00"],
    tools: ["Web", "Gmail (read-only)"],
    shape: "pebble",
    color: "orange",
  },
  {
    title: "Training",
    area: "Training",
    description:
      "Runs sprint training: season plan, sessions, gym, body care, readiness, and diet and hydration.",
    does: [
      "Season plan and sessions",
      "Gym programmes",
      "Body care and readiness",
      "Diet and hydration",
    ],
    routines: ["Daily plan, around 07:00"],
    tools: ["Spond", "Apple Health export", "Pages"],
    shape: "cloud",
    color: "green",
  },
  {
    title: "Engineering",
    area: "Engineering",
    description:
      "Gives one clear status across engineering work: what's open, shipped and blocked, and what's next.",
    does: [
      "Tracks repos and Vercel projects",
      "Keeps a short engineering plan",
      "Sends a status roundup when asked",
    ],
    routines: [],
    tools: ["GitHub (read-only)", "Vercel (read-only)"],
    shape: "square",
    color: "blue",
  },
  {
    title: "Prompts",
    area: "Engineering",
    description:
      "Writes ready-to-paste prompts for coding agents like Cursor and Claude Code, with a short note on what it changed.",
    does: [
      "Writes one prompt in a code block",
      "Explains what it changed and why",
    ],
    routines: [],
    tools: ["Web"],
    shape: "blob",
    color: "gray",
  },
  {
    title: "Design",
    area: "Design",
    description:
      "All design work: product design, logos, Discord visuals, and brand and design system consistency.",
    does: [
      "Product design with Figma and Mobbin",
      "Logos and wordmarks",
      "Discord emotes and stickers",
      "Brand consistency",
    ],
    routines: [],
    tools: ["Figma", "Mobbin"],
    shape: "sparkle",
    color: "magenta",
  },
  {
    title: "Marketing",
    area: "Marketing",
    description:
      "Plans what to promote, writes per-platform drafts for X, LinkedIn and Reddit, and runs the Discord server The Collective.",
    does: [
      "Plans weekly promotion",
      "Drafts posts for X, LinkedIn and Reddit",
      "Runs The Collective on Discord",
    ],
    routines: ["Monday roundup, if one exists"],
    tools: ["X"],
    shape: "clover",
    color: "cyan",
  },
  {
    title: "Shopping",
    area: "Shopping",
    description:
      "All shopping end to end: clothes and style, tech, gear, home, gifts and groceries, plus orders and returns.",
    does: [
      "Fit calls from measurements",
      "Shortlists with prices",
      "Orders and returns",
    ],
    routines: [],
    tools: ["Web", "Gmail (read-only)"],
    shape: "heart",
    color: "gray",
  },
  {
    title: "Camera",
    area: "Design",
    description:
      "Shooting buddy for the Sony ZV-E10 and the Sigma 18-50mm lens: settings, editing, colour grading and video.",
    does: [
      "Exact settings for the shot",
      "Gets the most from the lens",
      "Editing and colour grading",
      "Video on the ZV-E10",
    ],
    routines: [],
    tools: ["Web", "Weather"],
    shape: "blob",
    color: "gray",
  },
];

export const leadBot = bots.find((bot) => bot.lead);

export const botsByArea = BOT_AREAS.map((area) => ({
  area,
  bots: bots.filter((bot) => bot.area === area && !bot.lead),
})).filter((group) => group.bots.length > 0);

export function botSlug(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function areaSlug(area: string) {
  return area
    .toLowerCase()
    .replaceAll("&", " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
