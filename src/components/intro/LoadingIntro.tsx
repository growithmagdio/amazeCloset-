"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

/**
 * Opening film for the first visit of a session, drawn on one canvas.
 *
 * A large golden reindeer gallops in from the left and stops in the middle.
 * The AmazeCloset heading appears on the right; the reindeer dashes to it,
 * picks it up, turns and runs back while the heading floats to the centre
 * and settles on the floor. The reindeer then leaps onto the "C" and stands,
 * the letters light up, a burst of light opens and the site fades in.
 *
 * Around it: falling snow and gold dust, soft bokeh, a glowing floor with
 * the reindeer's reflection, and a sparkle trail behind it as it runs.
 *
 * The reindeer is a sprite sheet of 50 frames cut from the client's reference
 * film and tinted to the brand gold. Every cell is aligned nose-right with the
 * hooves on the cell's bottom edge.
 */

const SEEN_KEY = "ac_intro_seen";
const SHEET = { src: "/images/intro/deer-sheet.avif", fallback: "/images/intro/deer-sheet.webp", cw: 599, ch: 340, cols: 8, n: 50 };
const WORD = { src: "/images/intro/wordmark.webp", sx: 20, sy: 150, sw: 984, sh: 162 };
// Measured in the wordmark crop
const C_X = (612 - WORD.sx) / WORD.sw; // centre of the "C"
const C_TOP = (163 - WORD.sy) / WORD.sh; // top of the "C"
const BASE = (303 - WORD.sy) / WORD.sh; // baseline
const GLYPH = (305 - 163) / WORD.sw; // letter height as a share of the wordmark width
// Standing frame, and where its hooves sit (share of cell width from the left)
const STAND = 20;
const STAND_FEET = (0.631 + 0.934) / 2;

// Timeline (ms from when the reindeer is ready)
const T = {
  runIn: 250,
  stand: 1000,
  headIn: 1050,
  dash: 1650,
  pick: 2450,
  back: 2750,
  turn: 3850,
  leap: 4000,
  land: 4620,
  glow: 4700,
  burst: 5150,
  flash: 5750,
  fade: 6050,
  done: 6600,
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t;
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const frameOf = (a: number, b: number, p: number) => Math.min(b, a + Math.floor(p * (b - a + 1)));

type P = { x: number; y: number; vx: number; vy: number; life: number; age: number; r: number; hue: number };
type Flake = { x: number; y: number; r: number; v: number; sway: number; ph: number; a: number; blur: boolean };
type Bokeh = { x: number; y: number; r: number; v: number; a: number; ph: number };

/** Inline guard, runs before the overlay is parsed: skip the film for the rest of the session */
const GUARD = `try{document.documentElement.dataset.intro=sessionStorage.getItem("${SEEN_KEY}")?"skip":"play"}catch(e){document.documentElement.dataset.intro="skip"}`;

export function LoadingIntro() {
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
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
    const canvas = canvasRef.current;
    const root = rootRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !root || !ctx) {
      finish();
      return;
    }
    document.documentElement.style.overflow = "hidden";
    window.scrollTo(0, 0);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---- assets -------------------------------------------------------------
    const sheet = new Image();
    const word = new Image();
    // AVIF is less than half the size; older browsers fall back to WebP
    sheet.onerror = () => {
      if (sheet.src.indexOf(SHEET.fallback) === -1) sheet.src = SHEET.fallback;
    };
    sheet.src = SHEET.src;
    word.src = WORD.src;
    let ready = 0; // time the film starts, once both images are in
    const loaded = () => sheet.complete && sheet.naturalWidth > 0 && word.complete && word.naturalWidth > 0;

    // ---- sizing ------------------------------------------------------------
    let W = 0, H = 0, dpr = 1, phone = false;
    let wordW = 0, wordH = 0, glyph = 0, dh = 0, dw = 0, floor = 0;
    let wordGold: HTMLCanvasElement | null = null;
    let wordShine: HTMLCanvasElement | null = null;
    let wordGlow: HTMLCanvasElement | null = null;
    let glowPad = 0;
    let bgCanvas: HTMLCanvasElement | null = null;
    let flakes: Flake[] = [];
    let bokeh: Bokeh[] = [];
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);

    const buildWord = () => {
      if (!word.naturalWidth) return;
      const w = Math.max(1, Math.round(wordW * dpr));
      const h = Math.max(1, Math.round(wordH * dpr));
      const g = document.createElement("canvas");
      g.width = w;
      g.height = h;
      const c = g.getContext("2d")!;
      c.drawImage(word, WORD.sx, WORD.sy, WORD.sw, WORD.sh, 0, 0, w, h);
      c.globalCompositeOperation = "source-atop";
      const grad = c.createLinearGradient(0, h * 0.05, 0, h * 0.95);
      grad.addColorStop(0, "#FFF6E2");
      grad.addColorStop(0.45, "#F1DDB3");
      grad.addColorStop(0.75, "#D2AE72");
      grad.addColorStop(1, "#A9824A");
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      wordGold = g;
      glowPad = Math.round(70 * dpr);
      const gl = document.createElement("canvas");
      gl.width = w + glowPad * 2;
      gl.height = h + glowPad * 2;
      const gc = gl.getContext("2d")!;
      gc.shadowColor = "rgba(240,200,120,0.85)";
      gc.shadowBlur = 48 * dpr;
      gc.drawImage(g, glowPad, glowPad);
      gc.shadowBlur = 16 * dpr;
      gc.drawImage(g, glowPad, glowPad);
      wordGlow = gl;
      const s = document.createElement("canvas");
      s.width = w;
      s.height = h;
      wordShine = s;
    };

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      phone = W < 640;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      wordW = phone ? W * 0.9 : Math.min(W * 0.6, 900);
      wordH = (wordW * WORD.sh) / WORD.sw;
      glyph = wordW * GLYPH;
      dh = phone ? Math.min(H * 0.26, glyph * 3.6) : Math.min(H * 0.42, glyph * 2.9);
      dw = (dh * SHEET.cw) / SHEET.ch;
      floor = Math.min(H * 0.74, H / 2 + (glyph + dh) / 2 + H * 0.03);
      buildWord();
      bgCanvas = document.createElement("canvas");
      bgCanvas.width = canvas.width;
      bgCanvas.height = canvas.height;
      {
        const b = bgCanvas.getContext("2d")!;
        b.scale(dpr, dpr);
        b.fillStyle = "#0E0B0A";
        b.fillRect(0, 0, W, H);
        const bg = b.createRadialGradient(W / 2, floor - dh * 0.4, 0, W / 2, floor - dh * 0.4, Math.max(W, H) * 0.7);
        bg.addColorStop(0, "rgba(120,92,58,0.30)");
        bg.addColorStop(0.45, "rgba(52,40,30,0.22)");
        bg.addColorStop(1, "rgba(0,0,0,0)");
        b.fillStyle = bg;
        b.fillRect(0, 0, W, H);
        const fl = b.createLinearGradient(0, floor, 0, H);
        fl.addColorStop(0, "rgba(60,46,34,0.55)");
        fl.addColorStop(1, "rgba(14,11,10,0)");
        b.fillStyle = fl;
        b.fillRect(0, floor, W, H - floor);
        const vg = b.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
        vg.addColorStop(0, "rgba(0,0,0,0)");
        vg.addColorStop(1, "rgba(0,0,0,0.5)");
        b.fillStyle = vg;
        b.fillRect(0, 0, W, H);
      }
      const nF = phone ? 90 : 170;
      flakes = Array.from({ length: nF }, () => {
        const blur = Math.random() < 0.18;
        return {
          x: rnd(0, W),
          y: rnd(-H, H),
          r: blur ? rnd(3, 6) : rnd(0.9, 2.6),
          v: blur ? rnd(30, 55) : rnd(14, 42),
          sway: rnd(8, 26),
          ph: rnd(0, Math.PI * 2),
          a: blur ? rnd(0.12, 0.26) : rnd(0.35, 0.9),
          blur,
        };
      });
      bokeh = Array.from({ length: phone ? 7 : 12 }, () => ({
        x: rnd(0, W),
        y: rnd(H * 0.05, H * 0.8),
        r: rnd(30, phone ? 70 : 120),
        v: rnd(4, 12),
        a: rnd(0.03, 0.08),
        ph: rnd(0, Math.PI * 2),
      }));
    };
    resize();
    window.addEventListener("resize", resize);

    // ---- particles ---------------------------------------------------------
    const parts: P[] = [];
    const emit = (x: number, y: number, n: number, speed: number, spread = Math.PI * 2, dir = 0, life = 1, r = 1.6) => {
      for (let i = 0; i < n && parts.length < 900; i++) {
        const a = dir + (Math.random() - 0.5) * spread;
        const s = speed * rnd(0.3, 1);
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: life * rnd(0.6, 1.2), age: 0, r: r * rnd(0.5, 1.3), hue: Math.random() });
      }
    };
    const trail: { x: number; y: number; t: number }[] = [];
    const fired = { pick: false, land: false, burst: false, head: false };

    // ---- drawing helpers ---------------------------------------------------
    const drawDeer = (frame: number, nx: number, fy: number, left: boolean, alpha = 1, reflect = false) => {
      const i = Math.max(0, Math.min(SHEET.n - 1, frame));
      const sx = (i % SHEET.cols) * SHEET.cw;
      const sy = Math.floor(i / SHEET.cols) * SHEET.ch;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(nx, reflect ? fy : 0);
      if (reflect) ctx.scale(1, -1);
      if (left) ctx.scale(-1, 1);
      const y = reflect ? -dh : fy - dh;
      ctx.drawImage(sheet, sx, sy, SHEET.cw, SHEET.ch, -dw, y, dw, dh);
      ctx.restore();
    };

    const drawWord = (cx: number, base: number, scale: number, alpha: number, glow: number, shine: number) => {
      if (!wordGold || alpha <= 0) return;
      const w = wordW * scale;
      const h = wordH * scale;
      const x = cx - w / 2;
      const y = base - h * BASE;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(wordGold, x, y, w, h);
      if (glow > 0.01 && wordGlow) {
        const pad = (glowPad / dpr) * scale;
        ctx.globalAlpha = alpha * Math.min(1, glow);
        ctx.drawImage(wordGlow, x - pad, y - pad, w + pad * 2, h + pad * 2);
      }
      ctx.restore();
      if (shine > 0 && shine < 1 && wordShine && wordGold) {
        const c = wordShine.getContext("2d")!;
        const sw = wordShine.width, sh = wordShine.height;
        c.clearRect(0, 0, sw, sh);
        c.globalCompositeOperation = "source-over";
        c.drawImage(wordGold, 0, 0);
        c.globalCompositeOperation = "source-in";
        const px = lerp(-0.3, 1.3, shine) * sw;
        const g = c.createLinearGradient(px - sw * 0.18, 0, px + sw * 0.18, sh);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(0.5, "rgba(255,250,235,0.95)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = g;
        c.fillRect(0, 0, sw, sh);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha;
        ctx.drawImage(wordShine, x, y, w, h);
        ctx.restore();
      }
    };

    const makeGlow = (warm: number) => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g2 = c.getContext("2d")!;
      const cr = Math.round(lerp(255, 236, warm)), cg = Math.round(lerp(248, 196, warm)), cb = Math.round(lerp(232, 120, warm));
      const g = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, `rgba(${cr},${cg},${cb},1)`);
      g.addColorStop(0.35, `rgba(${cr},${cg},${cb},0.45)`);
      g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      g2.fillStyle = g;
      g2.fillRect(0, 0, 128, 128);
      return c;
    };
    const glows = [makeGlow(0.1), makeGlow(0.5), makeGlow(0.85)];
    const glowDot = (x: number, y: number, r: number, a: number, warm = 0.5) => {
      if (a <= 0.003 || r <= 0) return;
      const sp = glows[warm < 0.3 ? 0 : warm < 0.7 ? 1 : 2];
      const prev = ctx.globalAlpha;
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(sp, x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = prev;
    };
    // rays, drawn once and rotated
    let rayCanvas: HTMLCanvasElement | null = null;
    const makeRays = (R: number) => {
      const c = document.createElement("canvas");
      const size = Math.round(Math.min(1024, R * 2));
      c.width = c.height = size;
      const g2 = c.getContext("2d")!;
      const r = size / 2;
      g2.translate(r, r);
      for (let k = 0; k < 40; k++) {
        g2.rotate((Math.PI * 2) / 40 + (k % 2 ? 0.02 : -0.01));
        const len = r * (0.45 + (0.55 * ((k * 37) % 11)) / 10);
        // three layered wedges give a soft edge without a blur filter
        for (let L = 0; L < 3; L++) {
          const spread = len * 0.006 * (1 + (k % 3)) * (1 + L * 1.6);
          const gr = g2.createLinearGradient(0, 0, len, 0);
          gr.addColorStop(0, `rgba(255,236,196,${0.34 / (L + 1)})`);
          gr.addColorStop(1, "rgba(255,236,196,0)");
          g2.fillStyle = gr;
          g2.beginPath();
          g2.moveTo(0, 0);
          g2.lineTo(len, -spread);
          g2.lineTo(len, spread);
          g2.closePath();
          g2.fill();
        }
      }
      return c;
    };

    // ---- the scene at time t ------------------------------------------------
    let last = 0;
    let firstNow = 0;

    const scene = (t: number, dt: number, clock: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // background (pre-drawn)
      ctx.globalCompositeOperation = "source-over";
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // bokeh
      ctx.globalCompositeOperation = "lighter";
      for (const b of bokeh) {
        b.x += b.v * dt * (0.6 + 0.4 * Math.sin(clock / 2000 + b.ph));
        if (b.x - b.r > W) b.x = -b.r;
        glowDot(b.x, b.y + Math.sin(clock / 1700 + b.ph) * 10, b.r, b.a * (0.7 + 0.3 * Math.sin(clock / 900 + b.ph)), 0.75);
      }

      // ---- story state ----
      // word (heading): position, scale
      const s0 = phone ? 0.36 : 0.36;
      const hx0 = W - (wordW * s0) / 2 - W * 0.06;
      const headA = easeOut(span(t, T.headIn, T.headIn + 500));
      const pBack = ease(span(t, T.back, T.turn));
      let hx = hx0, hs = s0, hb = floor;
      if (t >= T.back) {
        hx = lerp(hx0, W / 2, pBack);
        hs = lerp(s0, 1, pBack);
        hb = floor - Math.sin(Math.PI * pBack) * H * 0.2;
      }
      // pick: the heading gives a little hop when the reindeer reaches it
      const pPick = span(t, T.pick, T.back);
      if (t >= T.pick && t < T.back) hb = floor - Math.sin(Math.PI * pPick) * glyph * 0.4;
      const glow = easeOut(span(t, T.glow, T.burst + 300)) * (1 - 0.35 * span(t, T.burst + 300, T.flash));
      const pulse = t > T.headIn && t < T.back ? 0.25 + 0.15 * Math.sin(t / 180) : 0;
      const shine = span(t, T.glow + 150, T.glow + 950);

      // reindeer: frame, nose x, feet y, facing
      const Cx = W / 2 + wordW * (C_X - 0.5);
      const ctop = floor - wordH * (BASE - C_TOP) + 2;
      const endNx = Cx + dw * (1 - STAND_FEET);
      const standNx = phone ? W * 0.5 : W * 0.42;
      const pickNx = hx0 - (wordW * s0) / 2 + dw * 0.02;
      const backEndNx = W / 2 - wordW / 2 - dw * 0.04; // facing left, nose just left of the word
      let frame = STAND, nx = -dw, fy = floor, left = false, moving = 0;

      if (t < T.stand) {
        const p = span(t, T.runIn, T.stand);
        frame = frameOf(0, 11, p);
        nx = lerp(-dw * 0.08, standNx, easeOut(p));
        moving = 1 - p;
      } else if (t < T.dash) {
        frame = frameOf(12, 27, span(t, T.stand, T.dash));
        nx = standNx;
      } else if (t < T.pick) {
        const p = span(t, T.dash, T.pick);
        frame = frameOf(28, 45, p);
        nx = lerp(standNx, pickNx, ease(p));
        moving = 1;
      } else if (t < T.back) {
        const p = span(t, T.pick, T.back);
        frame = frameOf(46, 49, p);
        nx = pickNx + dw * 0.03 * easeOut(p);
      } else if (t < T.turn) {
        const p = span(t, T.back, T.turn);
        left = true;
        frame = frameOf(28, 45, Math.min(1, p * 1.15));
        const from = pickNx + dw * 0.03 - dw * 0.5;
        nx = lerp(from, backEndNx, ease(p));
        moving = 1;
      } else if (t < T.leap) {
        frame = STAND;
        nx = backEndNx + dw * 0.5;
      } else if (t < T.land) {
        const p = span(t, T.leap, T.land);
        frame = frameOf(36, 45, p);
        const from = backEndNx + dw * 0.5;
        nx = lerp(from, endNx, ease(p));
        fy = lerp(floor, ctop, easeIn(p)) - Math.sin(Math.PI * p) * dh * 0.55;
        moving = 1;
      } else {
        frame = STAND;
        nx = endNx;
        fy = ctop;
      }
      const onWord = t >= T.land;

      // rear of the body for the trail
      const rearX = left ? nx + dw * 0.45 : nx - dw * 0.45;
      const rearY = fy - dh * 0.55;
      if (moving > 0.05 && t > T.runIn) {
        trail.push({ x: rearX, y: rearY, t: clock });
        emit(rearX, rearY + rnd(-dh * 0.08, dh * 0.08), phone ? 2 : 4, 40, Math.PI * 0.9, left ? 0 : Math.PI, 1.1, 1.5);
      }
      while (trail.length && clock - trail[0].t > 650) trail.shift();

      // one-off bursts
      if (t >= T.headIn && !fired.head) {
        fired.head = true;
        emit(hx0, floor - glyph * s0 * 0.5, 50, 120, Math.PI * 2, 0, 1.2, 1.4);
      }
      if (t >= T.pick && !fired.pick) {
        fired.pick = true;
        emit(hx0 - (wordW * s0) / 2, floor - glyph * s0 * 0.5, 90, 190, Math.PI * 2, 0, 1.3, 1.7);
      }
      if (t >= T.land && !fired.land) {
        fired.land = true;
        emit(Cx, ctop, 60, 150, Math.PI * 0.9, -Math.PI / 2, 0.9, 1.5);
        emit(Cx, ctop, 30, 110, Math.PI * 0.3, 0, 0.8, 1.2);
        emit(Cx, ctop, 30, 110, Math.PI * 0.3, Math.PI, 0.8, 1.2);
      }
      if (t >= T.burst && !fired.burst) {
        fired.burst = true;
        emit(nx - dw * 0.22, fy - dh * 0.55, phone ? 130 : 170, phone ? 420 : 620, Math.PI * 2, 0, 1.6, 2.3);
      }
      // antler swirl just before the burst
      if (t > T.glow && t < T.burst) {
        const ang = t / 90;
        const ax = nx - dw * 0.03, ay = fy - dh * 0.86;
        for (let k = 0; k < 3; k++) {
          const a = ang + (k * Math.PI * 2) / 3;
          emit(ax + Math.cos(a) * dh * 0.22, ay + Math.sin(a) * dh * 0.12, 1, 20, Math.PI * 2, 0, 0.7, 1.6);
        }
      }

      // ---- reflection ----
      if (ready) {
        ctx.globalCompositeOperation = "source-over";
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, floor, W, H - floor);
        ctx.clip();
        if (!onWord) drawDeer(frame, nx, floor + (floor - fy), left, 0.16, true);
        // the word's reflection, once it sits on the floor
        if (wordGold && t >= T.turn - 200) {
          const w = wordW, h = wordH;
          ctx.save();
          ctx.globalAlpha = 0.13 * clamp((t - (T.turn - 200)) / 400);
          ctx.translate(0, floor * 2);
          ctx.scale(1, -1);
          ctx.drawImage(wordGold, W / 2 - w / 2, floor - h * BASE, w, h);
          ctx.restore();
        }
        const fade = ctx.createLinearGradient(0, floor, 0, floor + dh * 0.7);
        fade.addColorStop(0, "rgba(14,11,10,0.15)");
        fade.addColorStop(1, "rgba(14,11,10,1)");
        ctx.fillStyle = fade;
        ctx.fillRect(0, floor, W, H - floor);
        ctx.restore();
      }

      // floor line, drawn out from the middle
      const lineP = easeOut(clamp(clock / 900));
      const lg = ctx.createLinearGradient(0, 0, W, 0);
      lg.addColorStop(0, "rgba(198,163,106,0)");
      lg.addColorStop(0.5, `rgba(214,180,120,${0.55 + glow * 0.4})`);
      lg.addColorStop(1, "rgba(198,163,106,0)");
      ctx.fillStyle = lg;
      ctx.fillRect(W / 2 - (W / 2) * lineP, floor, W * lineP, 1);

      // light behind the reindeer at the end
      if (t > T.glow) {
        ctx.globalCompositeOperation = "lighter";
        const a = 0.35 * glow + 0.5 * span(t, T.burst - 100, T.flash);
        glowDot(nx - dw * 0.22, fy - dh * 0.5, dh * (1.1 + 1.6 * span(t, T.burst, T.flash)), a, 0.55);
        // rays
        const rays = span(t, T.burst - 50, T.flash + 200);
        if (rays > 0) {
          const R = Math.max(W, H) * 0.9;
          if (!rayCanvas) rayCanvas = makeRays(R);
          ctx.save();
          ctx.translate(nx - dw * 0.22, fy - dh * 0.5);
          ctx.rotate(t / 4000);
          ctx.globalAlpha = 0.3 * (1 - rays * 0.3) * clamp(rays * 4);
          ctx.drawImage(rayCanvas, -R, -R, R * 2, R * 2);
          ctx.restore();
        }
      }

      // ---- word ----
      ctx.globalCompositeOperation = "source-over";
      if (t >= T.headIn) drawWord(hx, hb, hs, headA, Math.max(glow, pulse), shine);

      // ---- trail ribbon: three wavy strands that fade towards their tail ----
      if (trail.length > 2) {
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        for (let sIdx = 0; sIdx < 3; sIdx++) {
          for (let k = 1; k < trail.length; k++) {
            const a0 = trail[k - 1], a1 = trail[k];
            const age = (clock - a1.t) / 650;
            const wave = (pt: { x: number; y: number; t: number }, kk: number) => {
              const ag = (clock - pt.t) / 650;
              return pt.y + Math.sin(kk * 0.28 + clock / 160 + sIdx * 2.1) * dh * (0.03 + 0.11 * ag) + (sIdx - 1) * dh * 0.035 * (0.5 + ag);
            };
            ctx.strokeStyle = `rgba(250,222,160,${(1 - age) * (0.55 - sIdx * 0.12)})`;
            ctx.lineWidth = (1 - age) * 2 + 0.4;
            ctx.beginPath();
            ctx.moveTo(a0.x, wave(a0, k - 1));
            ctx.lineTo(a1.x, wave(a1, k));
            ctx.stroke();
          }
        }
        // a soft glow over the freshest part of the ribbon
        const head = trail[trail.length - 1];
        glowDot(head.x, head.y, dh * 0.18, 0.18, 0.5);
      }

      // ---- reindeer ----
      if (ready && t >= T.runIn) {
        ctx.globalCompositeOperation = "source-over";
        drawDeer(frame, nx, fy, left);
      }

      // ---- particles ----
      ctx.globalCompositeOperation = "lighter";
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age >= p.life) {
          parts.splice(i, 1);
          continue;
        }
        p.vx *= 1 - dt * 1.6;
        p.vy = p.vy * (1 - dt * 1.6) + dt * 14;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const k = 1 - p.age / p.life;
        const tw = 0.6 + 0.4 * Math.sin((p.age + p.hue) * 30);
        glowDot(p.x, p.y, p.r * 4, 0.6 * k * tw, p.hue * 0.8);
        ctx.fillStyle = `rgba(255,246,222,${0.9 * k})`;
        ctx.fillRect(p.x - p.r * 0.5, p.y - p.r * 0.5, p.r, p.r);
      }

      // ---- snow & gold dust ----
      for (const f of flakes) {
        f.y += f.v * dt;
        const x = f.x + Math.sin(clock / 1400 + f.ph) * f.sway;
        if (f.y > H + 10) {
          f.y = -10;
          f.x = rnd(0, W);
        }
        if (f.blur) glowDot(x, f.y, f.r * 3, f.a, 0.15);
        else {
          ctx.fillStyle = `rgba(255,248,236,${f.a})`;
          ctx.beginPath();
          ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // the flash that opens the site
      const fp = span(t, T.flash, T.fade + 150);
      if (fp > 0) {
        ctx.globalCompositeOperation = "lighter";
        const r = Math.max(W, H) * (0.2 + 1.2 * easeOut(fp));
        const g = ctx.createRadialGradient(nx - dw * 0.22, fy - dh * 0.5, 0, nx - dw * 0.22, fy - dh * 0.5, r);
        g.addColorStop(0, `rgba(255,246,228,${0.95 * fp})`);
        g.addColorStop(0.6, `rgba(246,220,170,${0.55 * fp})`);
        g.addColorStop(1, "rgba(246,220,170,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
    };

    // ---- loop ----------------------------------------------------------------
    let cancelled = false;
    let fadeStarted = false;
    const loop = (now: number) => {
      if (cancelled) return;
      if (!firstNow) firstNow = now;
      const clock = now - firstNow;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      if (!ready && loaded()) {
        ready = now;
        buildWord();
      }
      const t = ready ? now - ready : -1;
      // once the fade has begun the last frame simply fades out: no more drawing
      if (!fadeStarted) scene(reduced && ready ? T.land + 100 : t, dt, clock);
      // The film now covers the page, so the early cover can come off and the
      // site underneath gets drawn now, not during the final fade
      if (document.documentElement.dataset.intro === "play") document.documentElement.dataset.intro = "running";
      // build the light rays while the reindeer stands, long before they are needed
      if (ready && !rayCanvas && t > T.stand) rayCanvas = makeRays(Math.max(W, H) * 0.9);
      if (ready && !reduced) {
        // the fade runs on the compositor, so it stays smooth even if the page is busy
        if (t >= T.fade && !fadeStarted) {
          fadeStarted = true;
          root.style.transition = `opacity ${T.done - T.fade}ms cubic-bezier(0.4, 0, 0.2, 1)`;
          root.style.opacity = "0";
        }
        if (t >= T.done) {
          finish();
          return;
        }
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);

    // if the reindeer can't load in time, don't hold the site back
    const fallback = setTimeout(() => {
      if (!ready) finish();
    }, 3500);
    let reducedTimer: ReturnType<typeof setTimeout> | undefined;
    if (reduced) {
      root.dataset.reduced = "1";
      reducedTimer = setTimeout(finish, 1600);
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelled = true;
      clearTimeout(fallback);
      if (reducedTimer) clearTimeout(reducedTimer);
      cancelAnimationFrame(raf.current);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", resize);
      document.documentElement.style.overflow = "";
    };
  }, [finish]);

  if (gone) return <script dangerouslySetInnerHTML={{ __html: "" }} suppressHydrationWarning />;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: GUARD }} suppressHydrationWarning />
      <div
        ref={rootRef}
        className="ac-intro fixed inset-0 z-[300] overflow-hidden bg-[#0E0B0A] will-change-[opacity]"
        data-testid="loading-intro"
        data-lenis-prevent
        role="dialog"
        aria-label="AmazeCloset"
        aria-modal="true"
      >
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block" />
        <button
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
