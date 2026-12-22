/**
 * Opting a link into a hover preview. Kept apart from the client layer
 * (link-preview.tsx) so server components can call it.
 */

export type PreviewKey = "jaguars" | "instagram" | "x" | "linkedin";

/** Spread onto an <a> to give it a preview. */
export function linkPreview(key: PreviewKey) {
  return { "data-preview": key } as const;
}
