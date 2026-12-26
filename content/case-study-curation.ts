/**
 * Editorial curation for the design case studies (V5, 25 December 2026).
 *
 * content/projects.ts stays the full source record: every summary, opening,
 * decision, flow and outcome as written. This file only chooses what a case
 * study shows. Each note is an exact sentence from that project's own
 * `decisions` or `outcome`, never a rewrite, so nothing is claimed here that
 * the record does not already say.
 *
 * What a case study shows, in order: the title and label, the summary, who
 * and where, the lead image, the opening (unless `opening` is false), the
 * project's media, and these notes as one short list.
 *
 * The generic "Flow" line and the "Outcome" prose are not shown: they mostly
 * restated the summary in broader terms. Where an outcome sentence carries a
 * specific fact, it is kept as a note. A copy of every case study as it stood
 * before this pass is kept locally (not in the repository) in docs/editorial-archive/.
 */
export type CaseCuration = {
  /** False hides the opening paragraphs, when they only restate the summary. */
  opening?: false;
  /** Exact sentences from the project's decisions or outcome. Empty: no list. */
  notes: string[];
};

export const CASE_CURATION: Record<string, CaseCuration> = {
  "social-content-systems": {
    opening: false,
    notes: [
      "Introduced bracket usage as a recurring brand device for names, subtext, and supporting information",
      "Developed condensed type variations through manual vertical scaling of our main font",
      "Introduced the radial Jaguars logo outline as a subtle graphic system element",
      "Used a consistent gradient map system built from black, teal, gold, and white",
      "Integrated sponsor requirements into the system without breaking visual consistency",
    ],
  },
  "london-series-2026": {
    notes: [
      "Aligned the 2026 London Games announcement rollout across U.S. and U.K. audiences simultaneously",
      "Designed the 2026 campaign around a single clear action: register your interest",
      "The London Games visual system is an ongoing part of how we show up for Jaguars UK, not a one-time campaign.",
      "The Blackletter DUUUVAL mark is now a consistent identifier across international activations.",
    ],
  },
  "prowler-throwback": {
    // The opening says what the system is for; the imagery carries the rest.
    notes: [],
  },
  "orlando-2027": {
    notes: [
      "Framed the announcement with a 'Greetings from Orlando' concept",
      "Supported a landing page for centralized information",
      "Extended into in-person event assets",
    ],
  },
  "pro-bowl-campaign": {
    notes: [
      "Adapted NFL assets into the Jaguars visual system",
      "Structured the campaign across multiple phases to sustain engagement",
      "Introduced real-time game day content to amplify voting moments",
      "Supported Pro Bowl voting across two seasons with a sustained, multi-phase campaign system.",
    ],
  },
  "season-tickets-2025": {
    notes: [
      "Helped direct a custom photo shoot to capture intentional, reusable imagery",
      "Combined individual portraits into a unified trio composition",
      "Introduced a radial jag head element to anchor the visual identity",
      "Introduced a design element that carried forward into broader brand usage.",
    ],
  },
  "stadium-of-the-future-deposit-campaign": {
    notes: [
      "Introduced gradient mapping as a core visual system to unify campaign assets",
      "Applied the radial jag element to reinforce brand identity within a future-focused context",
      "Combined player imagery with Stadium of the Future renderings to connect present and future",
      "Established an early use case for gradient mapping within the broader brand system.",
    ],
  },
  "small-market-team": {
    notes: [
      "Helped transition the brand from regular season visuals into a darker, playoff-specific identity",
      "Supported rapid content creation for high-visibility playoff moments",
      "Extended the campaign into physical merchandise to support grassroots activation",
    ],
  },
  "nfl-draft-creative": {
    notes: [
      "Extended the Draft identity across social, digital experiences, and site takeovers",
      "Executed real-time Draft content with speed and accuracy",
      "Contributed to New Era Draft cap refinement through brand feedback",
      "Led promotional creative for Draft caps across web and app experiences",
    ],
  },
  "sms-subscriber-growth": {
    notes: [
      "Made the value of SMS immediately tangible by using real message examples",
      "Introduced motion in email with marketing to help the message stand out",
      "Simplified the system around one clear action: subscribe",
      "Used familiar iOS-inspired UI patterns to reduce friction",
    ],
  },
  "youve-been-spotted": {
    notes: [
      "Designed the card as a simple entry point into the signup flow",
      "Used QR-based interaction to connect real-world fan moments to digital lead capture",
      "Kept the experience easy for staff to explain and fans to act on",
      "Extended the campaign identity into the merchandise to reinforce the overall experience",
    ],
  },
};
