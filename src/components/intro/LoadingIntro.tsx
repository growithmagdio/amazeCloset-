"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

/**
 * Opening film for the first visit of a session.
 * The golden stag of the logo bounds in from the left, runs past the middle
 * to the AmazeCloset heading waiting on the right, turns and drags it back to
 * the centre, then leaps onto the "C" and stands, exactly as in the logo.
 * The overlay then parts to open the site.
 *
 * Everything is drawn from the logo itself: the heading and standing stag are
 * the logo split in two (same canvas, so they line up exactly), and the two
 * running poses are generated to match.
 */

const SEEN_KEY = "ac_intro_seen";
const LOGO_W = 1024;
const LOGO_H = 341;
// Standing stag in logo coordinates
const STAG = { x0: 554, x1: 671, y0: 24, y1: 173 };
const HOOF_Y = STAG.y1 / LOGO_H; // hoof line, as a share of the logo height
const C_X = ((STAG.x0 + STAG.x1) / 2) / LOGO_W - 0.5; // stag centre, from the logo centre, as a share of width

// Timeline (ms)
const T = {
  line: 0,
  headingIn: 250,
  run1: 450,
  pick: 2150,
  run2: 2600,
  turn: 3750,
  leap: 3950,
  land: 4550,
  shine: 4650,
  exit: 5350,
  done: 6050,
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Inline guard, runs before the overlay is parsed: skip the film for the rest of the session */
const GUARD = `try{document.documentElement.dataset.intro=sessionStorage.getItem("${SEEN_KEY}")?"skip":"play"}catch(e){document.documentElement.dataset.intro="skip"}`;

export function LoadingIntro() {
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const leapRef = useRef<HTMLImageElement>(null);
  const gatherRef = useRef<HTMLImageElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const standRef = useRef<HTMLImageElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const shineRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const raf = useRef(0);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    cancelAnimationFrame(raf.current);
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    document.documentElement.dataset.intro = "done";
    document.documentElement.style.overflow = "";
    setGone(true);
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.intro === "skip") {
      const t = setTimeout(() => setGone(true), 0);
      return () => clearTimeout(t);
    }
    document.documentElement.style.overflow = "hidden";
    window.scrollTo(0, 0);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const imgs = [leapRef.current, gatherRef.current, standRef.current].filter(Boolean) as HTMLImageElement[];
    let start = 0;
    let cancelled = false;

    const frame = (now: number) => {
      if (cancelled) return;
      if (!start) start = now;
      const t = now - start;
      const stage = stageRef.current;
      const runner = runnerRef.current;
      if (!stage || !runner) return;

      const vw = window.innerWidth;
      const S = stage.offsetWidth; // rendered logo width
      const H = (S * LOGO_H) / LOGO_W;
      const stagH = (S * (STAG.y1 - STAG.y0)) / LOGO_W;
      // running poses drawn a touch larger than the standing stag, as a body in flight reads smaller
      runner.style.setProperty("--leap-h", `${stagH * 1.08}px`);
      runner.style.setProperty("--leap-w", `${stagH * 1.08 * 0.975}px`);
      runner.style.setProperty("--gather-h", `${stagH * 1.08}px`);
      runner.style.setProperty("--gather-w", `${stagH * 1.08 * 0.952}px`);
      const small = 0.42;
      // heading waiting on the right: its right edge a little in from the screen edge
      const headRightX = Math.min(vw / 2 - (S * small) / 2 - vw * 0.04, S * 0.62);
      const pickX = headRightX - (S * small) / 2 - stagH * 0.55; // stag stops just left of the small heading
      const startX = -vw / 2 - stagH * 1.6;
      const waitX = -S * 0.36;
      const cX = C_X * S;

      // --- heading (the logo without its stag) -----------------------------
      const heading = headingRef.current!;
      const hIn = clamp((t - T.headingIn) / 500);
      const drag = ease(clamp((t - T.run2) / (T.turn - T.run2 + 250)));
      const hx = lerp(headRightX, 0, drag);
      const hs = lerp(small, 1, drag) * (t > T.pick && t < T.run2 ? 1 + 0.04 * Math.sin(((t - T.pick) / (T.run2 - T.pick)) * Math.PI) : 1);
      // scale around the hoof line so the "C" stays on the running line
      heading.style.opacity = String(hIn);
      heading.style.transformOrigin = `50% ${HOOF_Y * 100}%`;
      heading.style.transform = `translateX(${hx}px) scale(${hs})`;

      // --- the running stag -----------------------------------------------
      let x = startX;
      let lift = 0;
      let tilt = 0;
      let facing = 1;
      let pose: "leap" | "gather" | "stand" = "gather";
      const stride = 360;
      const bound = (phaseT: number, amp: number) => {
        const p = (phaseT % stride) / stride;
        lift = Math.sin(p * Math.PI) * amp;
        tilt = Math.cos(p * Math.PI) * -7;
        pose = p > 0.14 && p < 0.86 ? "leap" : "gather";
      };

      if (t < T.run1) {
        x = startX;
      } else if (t < T.pick) {
        const p = (t - T.run1) / (T.pick - T.run1);
        x = lerp(startX, pickX, easeOut(p) * 0.15 + p * 0.85);
        bound(t - T.run1, stagH * 0.34 * (1 - p * 0.35));
      } else if (t < T.run2) {
        // reach the heading, dip the head, turn round
        const p = (t - T.pick) / (T.run2 - T.pick);
        x = pickX;
        pose = "stand";
        tilt = Math.sin(clamp(p * 1.6) * Math.PI) * 9;
        facing = p < 0.62 ? 1 : -1;
      } else if (t < T.turn) {
        const p = (t - T.run2) / (T.turn - T.run2);
        x = lerp(pickX, waitX, ease(p));
        facing = -1;
        bound(t - T.run2, stagH * 0.3 * (1 - ease(p) * 0.6));
      } else if (t < T.leap) {
        x = waitX;
        pose = "stand";
        facing = (t - T.turn) / (T.leap - T.turn) < 0.5 ? -1 : 1;
      } else if (t < T.land) {
        // the leap onto the C
        const p = (t - T.leap) / (T.land - T.leap);
        x = lerp(waitX, cX, ease(p));
        lift = Math.sin(p * Math.PI) * stagH * 0.95;
        tilt = lerp(-14, 10, p);
        pose = p < 0.12 || p > 0.9 ? "gather" : "leap";
        facing = 1;
      } else {
        x = cX;
        pose = "stand";
        facing = 1;
      }

      // runner is anchored at its bottom-centre on the hoof line
      runner.style.transform = `translate(${x}px, ${-lift}px) rotate(${facing * tilt}deg)`;
      flipRef.current!.style.transform = `scaleX(${facing})`;
      leapRef.current!.style.opacity = pose === "leap" ? "1" : "0";
      gatherRef.current!.style.opacity = pose === "gather" ? "1" : "0";
      const landed = t >= T.land;
      // standing pose is the real logo stag, drawn at its exact place on the logo
      standRef.current!.style.opacity = pose === "stand" || landed ? "1" : "0";
      runner.dataset.stand = pose === "stand" && !landed ? "1" : "0";
      runner.style.visibility = landed ? "hidden" : "visible";
      if (!landed && pose === "stand") {
        // between runs the stand pose rides with the runner
        standRef.current!.style.transform = `translateX(${x - cX}px) scaleX(${facing})`;
        standRef.current!.style.transformOrigin = `${((STAG.x0 + STAG.x1) / 2 / LOGO_W) * 100}% ${HOOF_Y * 100}%`;
      } else {
        standRef.current!.style.transform = landed
          ? `translateY(${Math.sin(clamp((t - T.land) / 260) * Math.PI) * -stagH * 0.04}px)`
          : "none";
      }

      // --- line, shine and exit --------------------------------------------
      const lineP = easeOut(clamp((t - T.line) / 900));
      const lineOut = clamp((t - T.land) / 500);
      lineRef.current!.style.transform = `scaleX(${lineP})`;
      lineRef.current!.style.opacity = String(0.55 * (1 - lineOut));
      lineRef.current!.style.top = `calc(50% + ${(HOOF_Y - 0.5) * H}px)`;
      const sh = clamp((t - T.shine) / 700);
      shineRef.current!.style.opacity = sh > 0 && sh < 1 ? "1" : "0";
      shineRef.current!.style.transform = `translateX(${lerp(-60, 160, ease(sh))}%) skewX(-18deg)`;

      const ex = ease(clamp((t - T.exit) / (T.done - T.exit)));
      stage.style.transform = `scale(${1 - ex * 0.08})`;
      stage.style.opacity = String(1 - clamp((t - T.exit) / 420));
      topRef.current!.style.transform = `translateY(${-ex * 100}%)`;
      bottomRef.current!.style.transform = `translateY(${ex * 100}%)`;
      if (skipRef.current) skipRef.current.style.opacity = t > T.exit ? "0" : "1";

      if (t >= T.done) {
        finish();
        return;
      }
      raf.current = requestAnimationFrame(frame);
    };

    const go = () => {
      if (cancelled) return;
      if (reduced) {
        // a simple reveal of the logo, then open
        const root = rootRef.current;
        if (root) root.dataset.reduced = "1";
        setTimeout(finish, 1200);
        return;
      }
      raf.current = requestAnimationFrame(frame);
    };

    // wait for the artwork (but never more than a moment)
    let pending = imgs.length;
    const ready = () => {
      pending -= 1;
      if (pending <= 0) go();
    };
    const fallback = setTimeout(() => {
      pending = 0;
      go();
    }, 1500);
    imgs.forEach((im) => (im.complete ? ready() : im.addEventListener("load", ready, { once: true })));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelled = true;
      clearTimeout(fallback);
      cancelAnimationFrame(raf.current);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [finish]);

  if (gone) return <script dangerouslySetInnerHTML={{ __html: "" }} suppressHydrationWarning />;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: GUARD }} suppressHydrationWarning />
      <div
        ref={rootRef}
        className="ac-intro fixed inset-0 z-[300] overflow-hidden"
        data-testid="loading-intro"
        data-lenis-prevent
        role="dialog"
        aria-label="AmazeCloset"
        aria-modal="true"
      >
        {/* two halves that part to open the site */}
        <div ref={topRef} className="absolute inset-x-0 top-0 h-1/2 bg-[#100D0D] will-change-transform" />
        <div ref={bottomRef} className="absolute inset-x-0 bottom-0 h-1/2 bg-[#100D0D] will-change-transform" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_38%_at_50%_52%,rgba(198,163,106,0.10),transparent_70%)]" />

        {/* the running line */}
        <div
          ref={lineRef}
          aria-hidden="true"
          className="absolute left-0 right-0 h-px origin-center bg-gradient-to-r from-transparent via-[#C6A36A] to-transparent"
          style={{ top: "50%", transform: "scaleX(0)" }}
        />

        <div className="absolute inset-0 flex items-center justify-center">
          <div
            ref={stageRef}
            className="ac-intro-stage relative w-[min(86vw,720px)]"
            style={{ aspectRatio: `${LOGO_W} / ${LOGO_H}` }}
          >
            {/* the heading, waiting on the right */}
            <div ref={headingRef} className="absolute inset-0 opacity-0 will-change-transform">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/intro/wordmark.webp" alt="AmazeCloset" className="absolute inset-0 h-full w-full select-none" draggable={false} />
              <div className="absolute inset-0 overflow-hidden" style={{ WebkitMaskImage: "url(/images/intro/wordmark.webp)", WebkitMaskSize: "100% 100%", maskImage: "url(/images/intro/wordmark.webp)", maskSize: "100% 100%" }}>
                <div ref={shineRef} className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#F4E2B4]/80 to-transparent opacity-0" />
              </div>
            </div>

            {/* the stag as it stands in the logo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={standRef}
              src="/images/intro/stag-stand.webp"
              alt=""
              className="absolute inset-0 h-full w-full select-none opacity-0"
              draggable={false}
            />

            {/* the running stag, anchored bottom-centre on the hoof line */}
            <div
              ref={runnerRef}
              aria-hidden="true"
              className="absolute will-change-transform"
              style={{
                left: `${(0.5 + C_X) * 100}%`,
                top: `${HOOF_Y * 100}%`,
                width: 0,
                height: 0,
                transform: "translateX(-200vw)",
              }}
            >
              <div ref={flipRef} className="absolute bottom-0 left-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={leapRef}
                  src="/images/intro/stag-leap.webp"
                  alt=""
                  className="ac-intro-pose absolute bottom-0 max-w-none select-none opacity-0"
                  style={{ height: "var(--leap-h)", left: "calc(var(--leap-w) / -2)" }}
                  draggable={false}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={gatherRef}
                  src="/images/intro/stag-gather.webp"
                  alt=""
                  className="ac-intro-pose absolute bottom-0 max-w-none select-none opacity-0"
                  style={{ height: "var(--gather-h)", left: "calc(var(--gather-w) / -2)" }}
                  draggable={false}
                />
              </div>
            </div>
          </div>
        </div>

        <button
          ref={skipRef}
          type="button"
          onClick={finish}
          className="absolute bottom-6 right-6 z-10 text-[0.6rem] uppercase tracking-[0.28em] text-[#BFB5A7] transition-opacity hover:text-[#C6A36A] cursor-pointer"
          data-testid="skip-intro"
        >
          Skip
        </button>
      </div>
    </>
  );
}
