/**
 * Who I am, in the few facts the site states. The homepage reads everything
 * from here: the opening sentence, the "More info" section and the footer.
 *
 * Nothing in this file is rounded up or guessed. Add a date only when it is
 * known.
 */

export const identity = {
  name: "Nick Johnson",
  role: "Designer, creative technology",
  employer: { name: "Jacksonville Jaguars", href: "https://www.jaguars.com/" },
};

/** Shown when "More info" is opened, before the lists. */
export const about =
  "I build tools that automate parts of creative production, from game-week assets and campaign suites to motion graphics.";

export type Role = { role: string; organization?: string; dates: string };

/** The role held now. */
export const currently: Role = {
  role: "Junior Graphic Designer",
  organization: "Jacksonville Jaguars",
  dates: "November 2023–present",
};

/** Earlier roles, most recent first. Both were also at the Jacksonville Jaguars. */
export const previously: Role[] = [
  { role: "Graphic Design Contractor", dates: "June–November 2023" },
  { role: "Graphic Design Intern", dates: "December 2022–May 2023" },
];

export type School = { school: string; degree: string; detail?: string; dates?: string };

export const education: School[] = [
  { school: "University of North Florida", degree: "B.B.A. Marketing", detail: "Minor in Digital Media and Analytics" },
];

export type ContactLink = { label: string; href: string; preview?: "instagram" | "x" | "linkedin" };

/** The footer, left to right. */
export const contact: ContactLink[] = [
  { label: "Email", href: "mailto:nickjohnson1397@gmail.com" },
  { label: "Instagram", href: "https://www.instagram.com/n1ckmade/", preview: "instagram" },
  { label: "X", href: "https://x.com/n1ckmade", preview: "x" },
  { label: "LinkedIn", href: "https://linkedin.com/in/nickjohnson1397/", preview: "linkedin" },
];

/** Where the footer clock is set. An IANA zone, so daylight saving is handled for us. */
export const home = { city: "Jacksonville, Florida", timeZone: "America/New_York" };
