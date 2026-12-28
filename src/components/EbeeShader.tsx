"use client";
import { useEffect, useRef } from "react";

type Props = { className?: string; style?: React.CSSProperties; speed?: number; maxDpr?: number };

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID & 1) << 2), float((gl_VertexID & 2) << 1)) - 1.0;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_progress;
uniform float u_period;
uniform int u_seed;
out vec4 fragColor;
#define TAU 6.28318530718

#define PAL_0 vec3(0.118, 0.137, 0.161)
#define PAL_1 vec3(0.157, 0.180, 0.204)
#define PAL_2 vec3(0.231, 0.263, 0.298)
#define PAL_3 vec3(0.690, 0.553, 0.220)
#define PAL_4 vec3(0.945, 0.910, 0.816)
#define SCALE 0.92
#define WARP 0.85
#define PERIOD_CELLS 2
#define GRAIN 0.03
#define VIGNETTE 0.38

uint st_mix(uint x) {
  x ^= x >> 16; x *= 0x7feb352du;
  x ^= x >> 15; x *= 0x846ca68bu;
  x ^= x >> 16;
  return x;
}
uint st_hash(ivec3 c) {
  uvec3 u = uvec3(c);
  return st_mix(u.x * 0x8da6b343u ^ st_mix(u.y * 0xd8163841u ^ st_mix(u.z * 0xcb1ab31fu ^ uint(u_seed))));
}
float st_rand(ivec3 c) { return float(st_hash(c) >> 8) * (1.0 / 16777216.0); }
vec3 st_grad(ivec3 c) {
  uint h = st_hash(c);
  return vec3(float(h & 1023u), float((h >> 10) & 1023u), float((h >> 20) & 1023u)) / 511.5 - 1.0;
}
float st_noise(vec3 p, int period) {
  ivec3 i = ivec3(floor(p));
  vec3 f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  int z0 = i.z % period;
  int z1 = (z0 + 1) % period;
  float a = dot(st_grad(ivec3(i.x,     i.y,     z0)), f - vec3(0.0, 0.0, 0.0));
  float b = dot(st_grad(ivec3(i.x + 1, i.y,     z0)), f - vec3(1.0, 0.0, 0.0));
  float c = dot(st_grad(ivec3(i.x,     i.y + 1, z0)), f - vec3(0.0, 1.0, 0.0));
  float d = dot(st_grad(ivec3(i.x + 1, i.y + 1, z0)), f - vec3(1.0, 1.0, 0.0));
  float e = dot(st_grad(ivec3(i.x,     i.y,     z1)), f - vec3(0.0, 0.0, 1.0));
  float g = dot(st_grad(ivec3(i.x + 1, i.y,     z1)), f - vec3(1.0, 0.0, 1.0));
  float h = dot(st_grad(ivec3(i.x,     i.y + 1, z1)), f - vec3(0.0, 1.0, 1.0));
  float k = dot(st_grad(ivec3(i.x + 1, i.y + 1, z1)), f - vec3(1.0, 1.0, 1.0));
  return 1.6 * mix(mix(mix(a, b, u.x), mix(c, d, u.x), u.y), mix(mix(e, g, u.x), mix(h, k, u.x), u.y), u.z);
}
float st_fbm(vec2 p, float progress, int period, int octaves) {
  float sum = 0.0;
  float amp = 0.5;
  int per = period;
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 8; i++) {
    if (i >= octaves) break;
    sum += amp * st_noise(vec3(p, progress * float(per)), per);
    p = turn * p * 2.03 + vec2(13.1, 7.7);
    amp *= 0.5;
    per *= 2;
  }
  return sum;
}
vec3 st_toLinear(vec3 c) { return pow(c, vec3(2.2)); }
vec3 st_toSrgb(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
vec3 st_ramp(float x) {
  x = clamp(x, 0.0, 1.0) * 4.0;
  vec3 c = mix(st_toLinear(PAL_0), st_toLinear(PAL_1), smoothstep(0.0, 1.0, x));
  c = mix(c, st_toLinear(PAL_2), smoothstep(1.0, 2.0, x));
  c = mix(c, st_toLinear(PAL_3), smoothstep(2.0, 3.0, x));
  return mix(c, st_toLinear(PAL_4), smoothstep(3.0, 4.0, x));
}
vec3 st_finish(vec3 linear, vec2 frag, float progress) {
  vec2 uv = frag / u_resolution;
  float edge = 1.0 - smoothstep(0.2, 1.2, length((uv - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0)) * 1.1);
  linear *= mix(1.0 - VIGNETTE, 1.0, edge);
  int frame = int(progress * u_period * 24.0);
  ivec3 cell = ivec3(ivec2(frag), frame);
  vec3 c = st_toSrgb(linear);
  c += (st_rand(cell) - 0.5) * GRAIN;
  c += (st_rand(cell + ivec3(0, 0, 7919)) + st_rand(cell + ivec3(0, 0, 104729)) - 1.0) / 255.0;
  return clamp(c, 0.0, 1.0);
}
void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - 0.5 * u_resolution) / u_resolution.y * SCALE;
  float t = u_progress;
  vec2 q = vec2(st_fbm(p, t, PERIOD_CELLS, 3), st_fbm(p + vec2(5.2, 1.3), t, PERIOD_CELLS, 3));
  float n = st_fbm(p + WARP * q, t, PERIOD_CELLS, 4);
  float x = clamp(0.42 + 0.55 * n + 0.10 * p.y, 0.0, 1.0);
  float glow = smoothstep(0.72, 0.92, x) * 0.18;
  vec3 col = st_ramp(x);
  col = mix(col, st_toLinear(PAL_3), glow * 0.35);
  fragColor = vec4(st_finish(col, frag, t), 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    throw new Error(gl.getShaderInfoLog(s) || "shader compile failed");
  }
  return s;
}

export default function EbeeShader({ className, style, speed = 1, maxDpr = 2 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) return;

    const period = 12;
    const seed = 7;
    const still = 0.22;
    let prog: WebGLProgram | null = null;
    let uRes: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uProg: WebGLUniformLocation | null = null;
    let uPeriod: WebGLUniformLocation | null = null;
    let uSeed: WebGLUniformLocation | null = null;
    let elapsed = 0;
    let last = -1;
    let raf = 0;
    let onScreen = false;
    let stopped = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const build = () => {
      const p = gl.createProgram()!;
      gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERTEX));
      gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
        throw new Error(gl.getProgramInfoLog(p) || "link failed");
      }
      prog = p;
      uRes = gl.getUniformLocation(p, "u_resolution");
      uTime = gl.getUniformLocation(p, "u_time");
      uProg = gl.getUniformLocation(p, "u_progress");
      uPeriod = gl.getUniformLocation(p, "u_period");
      uSeed = gl.getUniformLocation(p, "u_seed");
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    };

    const draw = (progress: number) => {
      if (!prog || gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, progress * period);
      gl.uniform1f(uProg, progress);
      gl.uniform1f(uPeriod, period);
      gl.uniform1i(uSeed, seed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const animating = () => !stopped && onScreen && !document.hidden && !reduced.matches;
    const frame = (now: number) => {
      raf = 0;
      const dt = last < 0 ? 0 : Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      elapsed = (elapsed + dt * speed) % period;
      draw(elapsed / period);
      if (animating()) raf = requestAnimationFrame(frame);
    };
    const refresh = () => {
      cancelAnimationFrame(raf); raf = 0; last = -1;
      if (stopped) return;
      if (!prog && onScreen && !gl.isContextLost()) build();
      resize();
      if (reduced.matches) draw(still);
      else if (animating()) raf = requestAnimationFrame(frame);
      else draw(elapsed / period);
    };

    const io = new IntersectionObserver((entries) => { onScreen = entries[entries.length - 1].isIntersecting; refresh(); });
    io.observe(canvas);
    const ro = new ResizeObserver(refresh);
    ro.observe(canvas);
    const onVis = () => refresh();
    document.addEventListener("visibilitychange", onVis);
    reduced.addEventListener("change", refresh);
    const lost = (e: Event) => { e.preventDefault(); prog = null; cancelAnimationFrame(raf); raf = 0; };
    const restored = () => { prog = null; refresh(); };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    refresh();

    return () => {
      stopped = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      document.removeEventListener("visibilitychange", onVis); reduced.removeEventListener("change", refresh);
      canvas.removeEventListener("webglcontextlost", lost); canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [speed, maxDpr]);

  return <canvas ref={ref} className={className} style={{ width: "100%", height: "100%", display: "block", ...style }} aria-hidden="true" />;
}
