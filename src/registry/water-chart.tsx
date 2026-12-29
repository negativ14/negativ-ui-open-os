"use client";

import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

import { cn } from "@/lib/utils";

/* A bar chart of glass tubes. The water level rises and falls with the
   value. One WebGL2 canvas draws every tube, one quad each. */

export type WaterRange = { value: string; label: string; data: { label: string; value: number }[] };

export const waterDefaults = {
  // Flow
  flowSpeed: 0.75, // tube heights per second
  flowAccel: 3, // how fast the flow gets going
  settle: 5.5, // how quickly it eases into the new level
  stagger: 55, // ms between one tube and the next
  // Waves
  stiffness: 1500,
  damping: 2.6,
  idle: 0.5,
  splash: 1, // ripples while the level moves
  stir: 1,
  meniscus: 3,
  depth: 0.2, // how much of the water's top you see
  // Water
  color: "#2b8cff",
  opacity: 0.86,
  bubbles: 0.55,
  bubbleSpeed: 1,
  caustics: 0.6,
  // Glass
  shine: 0.8,
  rim: 1,
  refraction: 0.35,
  wall: 2.5,
  ticks: 4,
  // Layout
  height: 300,
  tubeWidth: 48,
  tubeFill: 0.62, // share of its column a tube takes
  // Tubes coming and going. Leaving is always the quicker one.
  exit: 70, // ms to fade out
  enter: 200, // ms to fade in
  enterDelay: 130, // ms for the others to make room first
};

export type WaterSettings = typeof waterDefaults;

export type WaterChartHandle = { fill: () => void; drain: () => void; splash: () => void; reset: () => void };

const COLUMNS = 32;
const TOP = 8; // room in the canvas for the tube's mouth
const BOTTOM = 4;
const HEAD = 6; // room in a full tube above the water

const VERTEX = `#version 300 es
in vec2 a;
uniform vec2 u_size;
uniform vec4 u_quad;
out vec2 v_p;
void main() {
  vec2 p = mix(u_quad.xy, u_quad.zw, a);
  v_p = p;
  gl_Position = vec4(p.x / u_size.x * 2.0 - 1.0, 1.0 - p.y / u_size.y * 2.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_p;
out vec4 o;

uniform float u_dpr, u_time, u_dark, u_alpha;
uniform vec2 u_size;
uniform vec4 u_tube; // centre x, top y, radius, length
uniform float u_level, u_seed;
uniform float u_wave[${COLUMNS}];
uniform vec3 u_color;
uniform float u_opacity, u_bubbles, u_bubbleSpeed, u_caustics, u_shine, u_rim, u_refraction;
uniform float u_wall, u_ticks, u_meniscus, u_depth;

/* pow() is undefined for negative numbers, and smoothstep() for reversed edges. */
float sq(float x) {
  return x * x;
}

float ramp(float from, float to, float x) {
  float t = clamp((x - from) / (to - from), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

/* Test tube, open at the top: straight walls and a round bottom. */
float tube(vec2 p, float r, float len) {
  float cy = len - u_tube.z;
  if (p.y < cy) return abs(p.x) - r;
  return length(vec2(p.x, p.y - cy)) - r;
}

float wave(float u) {
  float f = clamp(u * 0.5 + 0.5, 0.0, 1.0) * float(${COLUMNS - 1});
  int i = int(floor(f));
  int j = min(i + 1, ${COLUMNS - 1});
  return mix(u_wave[i], u_wave[j], f - float(i));
}

/* Premultiplied "over". */
void over(inout vec4 dst, vec3 c, float a) {
  a = clamp(a, 0.0, 1.0);
  // A highlight can push a colour past white, which wraps round to green on iOS.
  dst = vec4(clamp(c, 0.0, 1.0) * a, a) + dst * (1.0 - a);
}

void main() {
  float aa = 0.75 / u_dpr;
  float R = u_tube.z, len = u_tube.w;
  vec2 p = v_p - u_tube.xy;
  float r = R - u_wall;
  float u = p.x / r;
  float inner = tube(p, r, len - u_wall);
  float outer = tube(p, R, len);
  float inside = ramp(aa, -aa, inner) * step(0.0, p.y);
  float cu = clamp(u, -1.0, 1.0);
  float round_ = sqrt(max(0.0, 1.0 - cu * cu)); // the tube's thickness here

  vec3 glass = mix(vec3(0.16, 0.19, 0.23), vec3(0.86, 0.91, 0.97), u_dark);
  vec3 shallow = mix(u_color, vec3(1.0), 0.42);
  vec3 deep = u_color * vec3(0.45, 0.55, 0.78);

  vec4 col = vec4(0.0);

  /* The empty glass. */
  over(col, glass, inside * (0.025 + 0.05 * pow(abs(cu), 4.0)));

  /* Where the water stands. */
  float low = len - u_wall;
  float surfaceY = low - u_level * (low - ${HEAD.toFixed(1)});
  float has = ramp(0.0, 0.012, u_level);
  float edge = pow(abs(cu), 6.0);
  float y = surfaceY - wave(cu) - u_meniscus * edge * has;
  float half_ = r * u_depth * round_;
  float front = y + half_;
  float back = y - half_;
  float body = ramp(-aa, aa, p.y - front) * inside * has;
  float top = ramp(-aa, aa, p.y - back) * ramp(aa, -aa, p.y - front) * inside * has;

  /* Graduations behind the glass. Water bends them wider, like a lens. */
  float wet = max(body, top);
  float bend = 1.0 + wet * u_refraction * (0.6 + 0.4 * round_);
  float tx = p.x / bend;
  float tickGap = (low - ${HEAD.toFixed(1)}) / max(1.0, u_ticks);
  float ty = mod(low - p.y + tickGap * 0.5, tickGap) - tickGap * 0.5;
  float tick = ramp(0.5 + aa, 0.5 - aa, abs(ty)) * step(abs(tx), r * 0.55) * step(8.0, low - p.y) * inside;
  over(col, glass, tick * mix(0.2, 0.12, wet));

  if (body > 0.0) {
    float down = clamp((p.y - y) / (len * 0.75), 0.0, 1.0);
    vec3 water = mix(shallow, u_color, ramp(0.0, 0.3, down));
    water = mix(water, deep, ramp(0.25, 1.0, down));
    /* Light bending through: darker toward the walls, bright in a narrow band. */
    water = mix(water, deep, ramp(0.6, 0.97, abs(cu)) * 0.55);
    water += vec3(0.16) * exp(-sq((cu + 0.42) * 5.0));
    water += vec3(0.09) * exp(-sq((cu - 0.55) * 6.0));
    float c = sin(p.x * 0.23 + u_time * 1.3 + sin(p.y * 0.07 - u_time)) * sin(p.y * 0.11 - u_time * 0.9 + sin(p.x * 0.17));
    water += vec3(0.22) * u_caustics * pow(max(0.0, c), 3.0) * (1.0 - down * 0.7);
    over(col, water, body * u_opacity * (0.88 + 0.12 * round_));

    /* Bubbles rising in their own lanes. */
    float amount = u_bubbles * 0.7;
    for (int k = 0; k < 2; k++) {
      float cell = k == 0 ? 17.0 : 11.0;
      float speed = (k == 0 ? 22.0 : 34.0) * u_bubbleSpeed;
      vec2 g = vec2(p.x + u_seed * 7.0 + float(k) * 5.3, p.y + u_time * speed) / cell;
      vec2 id = floor(g);
      float h = hash(id + float(k) * 19.0 + u_seed);
      if (h < amount * 0.35) {
        vec2 q = fract(g) - 0.5;
        q.x += sin(u_time * 2.0 + h * 40.0) * 0.14 + (hash(id.yx) - 0.5) * 0.4;
        float br = (0.09 + 0.13 * hash(id + 3.1)) * (k == 0 ? 1.0 : 0.8);
        float d = length(q);
        float ring = ramp(br, br - 0.07, d) * ramp(br - 0.14, br - 0.05, d);
        float spark = ramp(br * 0.45, 0.0, length(q - vec2(-br * 0.35, -br * 0.35)));
        over(col, vec3(1.0), (ring * 0.6 + spark * 0.8) * body * ramp(2.0, 12.0, p.y - front));
      }
    }
  }

  if (top > 0.0) {
    /* The surface, seen slightly from above. */
    float v = clamp((p.y - back) / max(1.0, front - back), 0.0, 1.0);
    vec3 skin = mix(shallow, u_color, v * 0.55);
    skin += vec3(0.25) * exp(-sq((cu + 0.3) * 3.0)) * (1.0 - v);
    over(col, skin, top * min(1.0, u_opacity + 0.05));
  }
  /* The bright lip of the meniscus, front and back. */
  float lineF = ramp(1.1, 0.0, abs(p.y - front)) * inside * has;
  float lineB = ramp(0.9, 0.0, abs(p.y - back)) * inside * has;
  over(col, mix(shallow, vec3(1.0), 0.55), lineF * 0.85 + lineB * 0.45);

  /* Glass walls over everything. */
  float open_ = step(0.0, p.y);
  float wallBand = ramp(aa, -aa, outer) * ramp(-aa, aa, inner) * open_;
  over(col, glass, wallBand * 0.1);
  over(col, glass, ramp(1.0 + aa, 0.0, abs(outer + 0.5)) * open_ * 0.34 * u_rim);
  over(col, vec3(1.0), ramp(1.2, 0.0, abs(inner - 0.4)) * open_ * mix(0.55, 0.14, u_dark) * u_rim);
  float fresnel = pow(clamp(abs(p.x) / R, 0.0, 1.0), 5.0);
  over(col, mix(glass, vec3(1.0), u_dark), fresnel * inside * 0.14 * u_rim);

  /* Two long reflections of a window. */
  float fade = ramp(4.0, 26.0, p.y) * ramp(len - R * 0.5, len - R * 1.5, p.y);
  float s1 = ramp(R * 0.13, R * 0.02, abs(p.x + R * 0.56));
  float s2 = ramp(1.3, 0.2, abs(p.x - R * 0.66));
  over(col, vec3(1.0), (s1 * 0.5 + s2 * 0.4) * fade * u_shine * mix(1.0, 0.62, u_dark) * step(0.0, -outer));

  /* The lip at the mouth. */
  float ry = R * u_depth * 0.8;
  float lip = (length(vec2(p.x / (R + 0.8), p.y / max(1.0, ry))) - 1.0) * min(R, ry);
  over(col, glass, ramp(1.2 + aa, 0.2, abs(lip)) * 0.42 * u_rim);
  over(col, vec3(1.0), ramp(1.0, 0.0, abs(lip + 1.2)) * 0.5 * u_shine * mix(1.0, 0.4, u_dark));

  // The canvas is premultiplied: no channel may be larger than the alpha.
  o = vec4(min(col.rgb, vec3(col.a)), col.a) * u_alpha;
}`;

type Tube = {
  x: number; // centre, in px
  alpha: number;
  level: number; // 0..1
  speed: number;
  target: number;
  wait: number; // seconds before it starts
  hold: number; // seconds before it shows
  h: Float32Array;
  v: Float32Array;
};

const makeTube = (x: number): Tube => ({
  x,
  alpha: 0,
  level: 0,
  speed: 0,
  target: 0,
  wait: 0,
  hold: 0,
  h: new Float32Array(COLUMNS),
  v: new Float32Array(COLUMNS),
});

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

type Engine = {
  setData: (values: number[], max: number) => void;
  setSettings: (next: WaterSettings) => void;
  handle: WaterChartHandle;
  destroy: () => void;
};

function createEngine(canvas: HTMLCanvasElement, labels: () => HTMLElement[], settings: WaterSettings, onFail: () => void): Engine | null {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;

  let s = settings;
  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  const tubes: Tube[] = [];
  let values: number[] = [];
  let top = 100;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let time = 0;
  let last = 0;
  let pending = 0;
  let frame = 0;
  let skip = false;
  let visible = false;
  let lost = false;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  const build = () => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const names = "size quad dpr time dark alpha tube level seed wave color opacity bubbles bubbleSpeed caustics shine rim refraction wall ticks meniscus depth";
    uniforms = Object.fromEntries(names.split(" ").map((n) => [n, gl.getUniformLocation(program, n === "wave" ? "u_wave[0]" : `u_${n}`)]));
    return true;
  };
  if (!build()) return null;

  const slot = () => width / Math.max(1, values.length);
  const radius = () => Math.min(s.tubeWidth, slot() * s.tubeFill) / 2;

  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // Tubes jump with the box; they only glide when the range changes.
    tubes.forEach((t, i) => (t.x = slot() * (i + 0.5)));
    wake();
  };

  /* One small step of the water: flow toward the level, then the waves. */
  const step = (t: Tube, i: number, dt: number) => {
    const diff = t.target - t.level;
    if (t.wait > 0) t.wait -= dt;
    const moving = t.wait <= 0 && Math.abs(diff) > 0.0004;
    const want = moving ? Math.sign(diff) : 0;
    if (moving) {
      const desired = Math.min(s.flowSpeed, Math.abs(diff) * s.settle);
      // Flow builds up gently and eases off by itself, so it never overshoots.
      const speed = Math.sign(t.speed) === want ? Math.abs(t.speed) : 0;
      t.speed = want * Math.min(desired, speed + s.flowAccel * dt);
      t.level += t.speed * dt;
    } else {
      t.speed = 0;
      if (t.wait <= 0) t.level = t.target;
    }

    const { h, v } = t;
    let mean = 0;
    for (let c = 0; c < COLUMNS; c++) {
      const lap = h[Math.max(0, c - 1)] + h[Math.min(COLUMNS - 1, c + 1)] - 2 * h[c];
      v[c] += (s.stiffness * lap - s.damping * v[c] - 30 * h[c]) * dt;
    }
    for (let c = 0; c < COLUMNS; c++) {
      h[c] += v[c] * dt;
      mean += h[c];
    }
    mean /= COLUMNS;
    for (let c = 0; c < COLUMNS; c++) h[c] = clamp(h[c] - mean, -14, 14);

    // Moving water ripples, more gently in a narrow tube.
    const calm = clamp(radius() / 24, 0.3, 1);
    const flow = Math.abs(t.speed) / Math.max(0.05, s.flowSpeed);
    if (flow > 0.05 && Math.random() < dt * 24) poke(t, Math.random(), (Math.random() < 0.5 ? -1 : 1) * 48 * s.splash * flow * calm);
    if (Math.random() < dt * 1.3) poke(t, Math.random(), (i % 2 ? 1 : -1) * 9 * s.idle);
  };

  const poke = (t: Tube, at: number, force: number) => {
    const c = Math.round(clamp(at, 0, 1) * (COLUMNS - 1));
    for (let o = -3; o <= 3; o++) {
      const j = c + o;
      if (j >= 0 && j < COLUMNS) t.v[j] += force * (1 - Math.abs(o) / 4);
    }
  };

  /* Value and day labels follow their tube. */
  const place = () => {
    const w = Math.round(slot());
    for (const el of labels()) {
      const i = Number(el.dataset.tube);
      const t = tubes[i];
      el.style.visibility = t && t.alpha > 0.01 ? "visible" : "hidden";
      if (!t) continue;
      el.style.width = `${w}px`;
      el.style.transform = `translateX(${Math.round(t.x - w / 2)}px)`;
      el.style.opacity = String(Math.round(t.alpha * 100) / 100);
      if (el.dataset.kind === "value") {
        const text = String(Math.round(t.level * top));
        if (el.textContent !== text) el.textContent = text;
      }
    }
  };

  const draw = () => {
    if (lost) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uniforms.size, width, height);
    gl.uniform1f(uniforms.dpr, dpr);
    gl.uniform1f(uniforms.time, time);
    gl.uniform1f(uniforms.dark, document.documentElement.classList.contains("dark") ? 1 : 0);
    gl.uniform3f(uniforms.color, ...rgb(s.color));
    for (const key of ["opacity", "bubbles", "bubbleSpeed", "caustics", "shine", "rim", "refraction", "wall", "ticks", "meniscus", "depth"] as const) {
      gl.uniform1f(uniforms[key], s[key]);
    }
    const R = radius();
    const len = height - TOP - BOTTOM;
    tubes.forEach((t, i) => {
      if (t.alpha < 0.01) return;
      gl.uniform4f(uniforms.quad, t.x - R - 4, 0, t.x + R + 4, height);
      gl.uniform4f(uniforms.tube, t.x, TOP, R, len);
      gl.uniform1f(uniforms.alpha, t.alpha);
      gl.uniform1f(uniforms.level, clamp(t.level, 0, 1));
      gl.uniform1f(uniforms.seed, i * 3.17 + 1);
      gl.uniform1fv(uniforms.wave, t.h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
  };

  const tick = (now: number) => {
    frame = 0;
    // The first frame's gap can be negative or huge; keep it sane.
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;

    const ease = 1 - Math.exp(-dt * 14);
    const leaving = tubes.some((t, i) => i >= values.length && t.alpha > 0);
    let busy = false;
    tubes.forEach((t, i) => {
      // A tube that's no longer needed fades where it stands, water and all.
      if (i >= values.length) {
        t.alpha = Math.max(0, t.alpha - (dt * 1000) / Math.max(1, s.exit));
        if (t.alpha > 0) busy = true;
        else {
          t.level = t.target = t.speed = 0;
          t.h.fill(0);
          t.v.fill(0);
        }
        return;
      }
      const home = slot() * (i + 0.5);
      // The others move once it has gone, so two tubes never cross.
      if (!leaving && t.x !== home) {
        t.x = Math.abs(home - t.x) < 0.3 ? home : t.x + (home - t.x) * ease;
        busy = true;
      }
      if (t.hold > 0) {
        t.hold -= dt;
        busy = true;
      } else if (t.alpha < 1) {
        t.alpha = Math.min(1, t.alpha + (dt * 1000) / Math.max(1, s.enter));
        busy = true;
      }
    });

    if (still.matches) {
      for (const t of tubes) {
        t.level = t.target;
        t.speed = t.wait = t.hold = 0;
        t.h.fill(0);
        t.v.fill(0);
        t.x = slot() * (tubes.indexOf(t) + 0.5);
        t.alpha = tubes.indexOf(t) < values.length ? 1 : 0;
      }
    } else {
      time += dt;
      pending = Math.min(pending + dt, 0.1);
      while (pending >= 1 / 120) {
        tubes.forEach((t, i) => step(t, i, 1 / 120));
        pending -= 1 / 120;
      }
      busy ||= tubes.some((t) => t.wait > 0 || t.level !== t.target || t.v.some((v) => Math.abs(v) > 12));
    }

    place();
    // Still water only needs half the frames.
    skip = !busy && !skip;
    if (!skip) draw();
    if (visible && !document.hidden && !lost && !still.matches) frame = requestAnimationFrame(tick);
  };

  function wake() {
    if (frame || !visible || lost) return;
    last = performance.now();
    skip = false;
    frame = requestAnimationFrame(tick);
  }

  let pointerX = 0;
  const pointer = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const R = radius();
    const i = tubes.findIndex((t) => Math.abs(x - t.x) <= R);
    const dx = clamp(event.movementX || x - pointerX, -20, 20);
    pointerX = x;
    if (i < 0) return;
    const t = tubes[i];
    const at = (x - t.x) / (2 * R) + 0.5;
    if (event.type === "pointerdown") poke(t, at, 320 * s.stir);
    else poke(t, at, -Math.abs(dx) * 7 * s.stir);
    wake();
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  sight.observe(canvas);
  const theme = new MutationObserver(wake);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const onRestored = () => {
    lost = false;
    if (build()) resize();
    else onFail();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  canvas.addEventListener("pointermove", pointer);
  canvas.addEventListener("pointerdown", pointer);
  document.addEventListener("visibilitychange", wake);
  still.addEventListener("change", wake);

  const setTargets = (targets: number[]) => {
    targets.forEach((target, i) => {
      const t = tubes[i];
      // A leaving tube keeps its water.
      t.target = i < values.length ? target : t.level;
      t.wait = t.hold + (i * s.stagger) / 1000;
    });
    wake();
  };

  return {
    setData(next, max) {
      // New tubes hold back while the ones already there make room.
      const hold = values.length ? s.enterDelay / 1000 : 0;
      values = next;
      top = max;
      while (tubes.length < values.length) tubes.push(makeTube(0));
      tubes.forEach((t, i) => {
        if (i >= values.length) t.hold = 0;
        else if (t.alpha === 0) {
          t.x = slot() * (i + 0.5);
          t.hold = hold;
        }
      });
      setTargets(tubes.map((_, i) => (i < values.length ? clamp(values[i] / max, 0, 1) : 0)));
    },
    setSettings(next) {
      s = next;
      wake();
    },
    handle: {
      fill: () => setTargets(tubes.map((_, i) => (i < values.length ? 0.94 : 0))),
      drain: () => setTargets(tubes.map(() => 0)),
      splash: () => {
        tubes.forEach((t) => poke(t, Math.random(), 420));
        wake();
      },
      reset: () => {
        for (const t of tubes) t.level = 0;
        setTargets(tubes.map((_, i) => (i < values.length ? clamp(values[i] / top, 0, 1) : 0)));
      },
    },
    destroy() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      theme.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      canvas.removeEventListener("pointermove", pointer);
      canvas.removeEventListener("pointerdown", pointer);
      document.removeEventListener("visibilitychange", wake);
      still.removeEventListener("change", wake);
    },
  };
}

export function WaterChart({
  title,
  unit,
  max = 100,
  ranges,
  defaultRange,
  settings,
  className,
  ref,
}: {
  title: string;
  unit?: string;
  max?: number;
  ranges: WaterRange[];
  defaultRange?: string;
  settings?: Partial<WaterSettings>;
  className?: string;
  ref?: Ref<WaterChartHandle>;
}) {
  const [value, setValue] = useState(defaultRange ?? ranges[0].value);
  const [plain, setPlain] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const merged = { ...waterDefaults, ...settings };

  const range = ranges.find((r) => r.value === value) ?? ranges[0];
  const slots = Math.max(...ranges.map((r) => r.data.length));
  const total = range.data.reduce((sum, d) => sum + d.value, 0);

  useEffect(() => {
    const labels = () => Array.from(box.current?.querySelectorAll<HTMLElement>("[data-tube]") ?? []);
    const made = createEngine(canvas.current!, labels, waterDefaults, () => setPlain(true));
    engine.current = made;
    // No WebGL2: draw the bars with plain boxes instead.
    if (!made) queueMicrotask(() => setPlain(true));
    return () => made?.destroy();
  }, []);

  useEffect(() => {
    engine.current?.setSettings(merged);
  });

  useEffect(() => {
    engine.current?.setData(
      range.data.map((d) => d.value),
      max,
    );
  }, [range, max]);

  useImperativeHandle(ref, () => ({
    fill: () => engine.current?.handle.fill(),
    drain: () => engine.current?.handle.drain(),
    splash: () => engine.current?.handle.splash(),
    reset: () => engine.current?.handle.reset(),
  }));

  return (
    <figure className={cn("flex w-full min-w-0 flex-col gap-4", className)}>
      <figcaption className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">{title}</span>
          <span className="text-sm text-muted-foreground tabular-nums">
            {total.toLocaleString("en-US")}
            {unit ? ` ${unit}` : ""} in total
          </span>
        </span>
        <SegmentedControl
          aria-label={`${title}: range`}
          value={value}
          onValueChange={(next) => setValue(String(next))}
          className="relative isolate inline-flex rounded-lg border border-border p-0.5 shadow-xs"
        >
          <SegmentedControlIndicator className="absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-10 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-md bg-muted transition-[left,width] duration-200 data-[activation-direction=none]:transition-none not-data-visible:invisible" />
          {ranges.map((r) => (
            <SegmentedControlItem key={r.value} value={r.value} className="h-7 rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors select-none hover:text-foreground data-checked:text-foreground">
              {r.label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </figcaption>

      <div ref={box} aria-hidden className="relative w-full select-none" style={{ height: merged.height + 44 }}>
        {Array.from({ length: slots }, (_, i) => (
          <span key={`v${i}`} data-tube={i} data-kind="value" className="invisible absolute top-0 left-0 text-center text-sm font-medium tabular-nums" />
        ))}
        <canvas ref={canvas} className={cn("absolute inset-x-0 top-5 w-full touch-pan-y", plain && "hidden")} style={{ height: merged.height }} />
        {plain && (
          <div className="absolute inset-x-0 top-5 flex" style={{ height: merged.height }}>
            {range.data.map((d) => (
              <span key={d.label} className="flex flex-1 flex-col items-center justify-end" style={{ padding: `${TOP}px 0 ${BOTTOM}px` }}>
                <span className="relative h-full w-3/5 max-w-12 overflow-hidden rounded-b-full border border-t-0 border-border">
                  <span className="absolute inset-x-0 bottom-0 transition-[height] duration-700" style={{ height: `${clamp(d.value / max, 0, 1) * 100}%`, background: merged.color }} />
                </span>
                <span className="text-sm tabular-nums">
                  {d.label}: {d.value}
                </span>
              </span>
            ))}
          </div>
        )}
        {Array.from({ length: slots }, (_, i) => (
          <span key={`l${i}`} data-tube={i} data-kind="label" className="invisible absolute bottom-0 left-0 flex flex-wrap justify-center gap-x-[0.25em] text-center text-[11px] leading-[13px] text-muted-foreground tabular-nums sm:text-xs sm:leading-4">
            {/* A narrow tube puts "Day" over its number instead of cutting it. */}
            {range.data[i]?.label.split(" ").map((word, w) => (
              <span key={w} className="max-w-full truncate">
                {word}
              </span>
            ))}
          </span>
        ))}
      </div>

      {/* The same numbers for screen readers. A wrapper hides
          them, because Firefox draws the caption of a hidden table. */}
      <div className="sr-only">
        <table>
          <caption>
            {title}, {range.label}
          </caption>
          <tbody>
            {range.data.map((d) => (
              <tr key={d.label}>
                <th scope="row">{d.label}</th>
                <td>
                  {d.value} {unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
