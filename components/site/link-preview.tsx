"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { PreviewKey } from "@/components/site/link-preview-attr";

/**
 * A small floating pill that names where a link goes, with the brand's own
 * mark. One shared layer serves every link on the page: a link opts in with
 * `data-preview="<key>"` (see `linkPreview()` in link-preview-attr.ts), and nothing else about the
 * link changes, so server-rendered links stay server-rendered.
 *
 * With a mouse the pill trails the pointer, a little below and to the right,
 * flipping and clamping at the viewport edges. With the keyboard it sits
 * beside the focused link. On touch it never appears. Position is written
 * straight to the DOM in a requestAnimationFrame loop, so moving the pointer
 * never re-renders anything; React only renders when the hovered link changes.
 */

type Preview = { label: string; icon: ReactNode };

/** Instagram's glyph on its app tile. */
function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="lp-ig" cx="0.3" cy="1.07" r="1.3">
          <stop offset="0" stopColor="#FFDD55" />
          <stop offset="0.1" stopColor="#FFDD55" />
          <stop offset="0.5" stopColor="#FF543E" />
          <stop offset="1" stopColor="#C837AB" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#lp-ig)" />
      <rect x="5.4" y="5.4" width="13.2" height="13.2" rx="3.9" fill="none" stroke="#fff" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="3.15" fill="none" stroke="#fff" strokeWidth="1.7" />
      <circle cx="15.75" cy="8.25" r="0.95" fill="#fff" />
    </svg>
  );
}

/** The X logo. */
function XIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
      />
    </svg>
  );
}

/** LinkedIn's "in" tile. */
function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
      <path
        fill="#0A66C2"
        d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.966 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
      />
    </svg>
  );
}

/** The Jaguars primary mark, stored locally in public/brand. */
function JaguarsIcon() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/jaguars.svg" width="18" height="14" alt="" decoding="async" />;
}

const PREVIEWS: Record<PreviewKey, Preview> = {
  jaguars: { label: "jaguars.com", icon: <JaguarsIcon /> },
  instagram: { label: "@n1ckmade", icon: <InstagramIcon /> },
  x: { label: "@n1ckmade", icon: <XIcon /> },
  linkedin: { label: "Nick Johnson", icon: <LinkedInIcon /> },
};

/** Distance from the pointer to the pill's nearest corner. */
const OFFSET_X = 14;
const OFFSET_Y = 18;
/** Above the pointer the arrow is not in the way, so the pill can sit closer. */
const OFFSET_ABOVE = 6;
/** Closest the pill may come to a viewport edge. */
const EDGE = 12;
/** Room the pill wants past its far side; with less, it flips to the other side. */
const FLIP_ROOM = 28;
/** Vertical breathing room kept inside the viewport when deciding to flip. */
const V_MARGIN = 4;
/** Extra room needed before an above-flipped pill returns below, so it never flickers at the boundary. */
const HYSTERESIS = 8;
/** Gap between a focused link and the pill. */
const FOCUS_GAP = 8;
/** How quickly the pill closes on its target, per second. Higher is tighter. */
const FOLLOW = 32;
/** Grace period on leaving a link, so crossing to a neighbour never flashes. */
const LEAVE_DELAY = 90;

const noopSubscribe = () => () => {};

function findPreviewLink(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) return null;
  const link = target.closest<HTMLAnchorElement>("a[data-preview]");
  return link && link.dataset.preview! in PREVIEWS ? link : null;
}

export function LinkPreviewLayer() {
  // True only in the browser, where the layer can portal into <body>.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [active, setActive] = useState<PreviewKey | null>(null);
  const [visible, setVisible] = useState(false);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mounted) return;
    const layer = layerRef.current;
    if (!layer) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let mode: "pointer" | "focus" | null = null;
    let current: HTMLAnchorElement | null = null;
    let leaveTimer: number | undefined;
    let frame = 0;
    let last = 0;
    // Where the pointer is, and where the pill is drawn.
    const pointer = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let placed = false;
    // Whether the pill is currently flipped above the pointer (sticky, see HYSTERESIS).
    let above = false;

    const size = () => ({ w: layer.offsetWidth, h: layer.offsetHeight });

    /** Below-right of the pointer, flipped to the other side when it would not fit. */
    const pointerTarget = () => {
      const { w, h } = size();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      let x = pointer.x + OFFSET_X;
      let y = pointer.y + OFFSET_Y;
      // Near the right or bottom edge (the footer sits close to the bottom),
      // move to the other side of the pointer rather than squeezing in.
      if (x + w > vw - FLIP_ROOM) x = pointer.x - OFFSET_X - w;
      // Below is the default. Flip only when the pill, at its real height,
      // would actually run past the viewport; come back once it fits again
      // with a little room to spare.
      const belowBottom = pointer.y + OFFSET_Y + h;
      const limit = vh - V_MARGIN;
      if (above ? belowBottom > limit - HYSTERESIS : belowBottom > limit) above = true;
      else above = false;
      if (above) y = pointer.y - OFFSET_ABOVE - h;
      return {
        x: Math.min(Math.max(x, EDGE), vw - w - EDGE),
        y: Math.min(Math.max(y, V_MARGIN), vh - h - V_MARGIN),
      };
    };

    /** Beside a focused link: above it, or below when there is no room. */
    const focusTarget = (link: HTMLElement) => {
      const { w, h } = size();
      const r = link.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      // Above the link, aligned to its start, so it never covers neighbouring
      // links in a row like the footer; below when there is no room above.
      const x = r.left;
      let y = r.top - FOCUS_GAP - h;
      if (y < EDGE) y = r.bottom + FOCUS_GAP;
      return {
        x: Math.min(Math.max(x, EDGE), vw - w - EDGE),
        y: Math.min(Math.max(y, EDGE), vh - h - EDGE),
      };
    };

    const draw = () => {
      layer.style.transform = `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0)`;
    };

    const tick = (now: number) => {
      frame = 0;
      if (!mode) return;
      const target = mode === "focus" && current ? focusTarget(current) : pointerTarget();
      if (!placed || mode === "focus" || reducedMotion.matches) {
        pos.x = target.x;
        pos.y = target.y;
        placed = true;
      } else {
        // Frame-rate independent easing: the same feel at 60Hz and 120Hz.
        const dt = Math.min((now - last) / 1000, 0.05);
        const k = 1 - Math.exp(-FOLLOW * dt);
        pos.x += (target.x - pos.x) * k;
        pos.y += (target.y - pos.y) * k;
      }
      last = now;
      draw();
      const settled = Math.abs(target.x - pos.x) < 0.1 && Math.abs(target.y - pos.y) < 0.1;
      if (!settled) frame = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const show = (link: HTMLAnchorElement, how: "pointer" | "focus") => {
      window.clearTimeout(leaveTimer);
      const wasShowing = mode !== null;
      // A fresh appearance starts exactly in place; only a pill already on
      // screen glides from one link to the next.
      if (!wasShowing || how !== mode) {
        placed = false;
        above = false;
      }
      mode = how;
      current = link;
      setActive(link.dataset.preview as PreviewKey);
      setVisible(true);
      schedule();
    };

    const hide = (immediate = false) => {
      window.clearTimeout(leaveTimer);
      const go = () => {
        mode = null;
        current = null;
        setVisible(false);
      };
      if (immediate) go();
      else leaveTimer = window.setTimeout(go, LEAVE_DELAY);
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !finePointer.matches) return;
      const link = findPreviewLink(e.target);
      if (!link) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (link !== current || mode !== "pointer") show(link, "pointer");
      else window.clearTimeout(leaveTimer);
    };

    const onPointerOut = (e: PointerEvent) => {
      if (mode !== "pointer") return;
      const from = findPreviewLink(e.target);
      const to = findPreviewLink(e.relatedTarget);
      if (from && from !== to) hide();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (mode !== "pointer" || e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      schedule();
    };

    const onFocusIn = (e: FocusEvent) => {
      const link = findPreviewLink(e.target);
      if (!link || !link.matches(":focus-visible")) return;
      show(link, "focus");
    };

    const onFocusOut = (e: FocusEvent) => {
      if (mode === "focus" && findPreviewLink(e.target) === current) hide(true);
    };

    const onPointerDown = () => {
      // A click or touch anywhere ends a keyboard preview.
      if (mode === "focus") hide(true);
    };

    const onScroll = () => {
      if (mode === "focus") schedule();
      else if (mode === "pointer") hide(true);
    };

    const onHidden = () => hide(true);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") hide(true);
    };

    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerout", onPointerOut);
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("blur", onHidden);

    return () => {
      window.clearTimeout(leaveTimer);
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("blur", onHidden);
    };
  }, [mounted]);

  if (!mounted) return null;

  return createPortal(
    // Decorative: every link with a preview already names its destination.
    <div ref={layerRef} className="link-preview" aria-hidden="true">
      <div className="link-preview__pill" data-visible={visible}>
        {(Object.keys(PREVIEWS) as PreviewKey[]).map((key) => (
          // Every preview stays mounted, so icons load once with the page
          // and switching links swaps visibility instead of remounting.
          <span key={key} className="link-preview__item" data-active={key === active}>
            <span className="link-preview__icon">{PREVIEWS[key].icon}</span>
            <span className="link-preview__label">{PREVIEWS[key].label}</span>
          </span>
        ))}
      </div>
    </div>,
    document.body,
  );
}
