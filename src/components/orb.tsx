import { useEffect, useRef } from "react";
import "./orb.css";

type Vec3 = [number, number, number];

const PALETTE: { a: Vec3; b: Vec3; c: Vec3; d: Vec3 } = {
  a: [0.55, 0.7, 0.8],
  b: [0.35, 0.3, 0.2],
  c: [1, 1, 1],
  d: [0.55, 0.2, 0],
};

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const FRAG = `
precision highp float;
uniform vec2  u_res;
uniform float u_time;
uniform float u_btime;
uniform float u_R;
uniform float u_sat;
uniform float u_hover;
uniform float u_pulse;
uniform float u_pdir;
uniform float u_p3;
uniform vec3  u_a, u_b, u_c, u_d;

vec3 srgbToP3(vec3 c){
  vec3 l = pow(clamp(c, 0.0, 1.0), vec3(2.2));
  l = mat3(0.8225, 0.0332, 0.0171,
           0.1774, 0.9669, 0.0724,
           0.0000, 0.0000, 0.9108) * l;
  return pow(l, vec3(1.0 / 2.2));
}

vec3 pal(float t){
  vec3 c = u_a + u_b * cos(6.28318 * (u_c * t + u_d));
  if (u_p3 > 0.5) c = srgbToP3(c);
  return c;
}

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec4 permute(vec4 x){ return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + 1.0 * C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

vec3 spin(vec3 v, float t){
  float a = t * 0.18, b = t * 0.06;
  float ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
  v = vec3(ca * v.x + sa * v.z, v.y, -sa * v.x + ca * v.z);
  return vec3(v.x, cb * v.y - sb * v.z, sb * v.y + cb * v.z);
}

void main(){
  float t = u_time;
  float bt = u_btime;
  vec2 bp = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float r = length(bp);

  float jelly = 0.07 * exp(-u_pulse * 5.0) * sin(u_pulse * 18.0);
  float R = u_R * (1.0 + 0.06 * u_hover + jelly);
  vec3 rim3 = spin(vec3(bp / max(r, 0.0001), 0.0), bt);
  float amp = 0.035 + 0.02 * u_hover;
  float rb = R * (1.0 + amp * snoise(rim3 * 0.9 + bt * 0.35));
  float aa = 1.5 / u_res.y;

  float ballD = r - rb;
  float soft = aa + 0.012 * clamp(ballD / 0.06, 0.0, 1.0);
  float blobMask = smoothstep(soft, -soft, ballD);

  vec2 q = bp / rb;
  float nz = sqrt(max(1.0 - dot(q, q), 0.0));
  float rim = pow(1.0 - nz, 1.6);

  vec2 qw = q + 0.22 * vec2(snoise(vec3(q * 1.3, bt * 0.3)), snoise(vec3(q * 1.3 + 5.2, bt * 0.3)));
  vec3 tintB = mix(clamp(pal(q.x * 0.3 + q.y * 0.25 + t * 0.04 + 0.5), 0.0, 1.0), vec3(1.0), 0.4);
  vec3 liquidCol = mix(vec3(1.0), tintB, 0.22);
  for (int k = 0; k < 4; k++){
    float fk = float(k);
    float ph = fk * 1.571;
    vec2 c = (0.36 + 0.14 * sin(bt * 0.7 + ph)) * vec2(cos(bt * (0.55 + 0.12 * fk) + ph), sin(bt * (0.7 - 0.08 * fk) + ph * 1.3));
    float ang = bt * 0.4 + ph;
    vec2 dq = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * (qw - c);
    dq *= vec2(0.8, 2.2);
    float g = exp(-dot(dq, dq) / 0.22);
    vec3 lobe = mix(clamp(pal(fk * 0.25 + t * 0.03), 0.0, 1.0), vec3(1.0), 0.18);
    liquidCol = mix(liquidCol, lobe, g * 0.85);
  }

  liquidCol = mix(liquidCol, tintB, rim * 0.7);
  float spec = exp(-dot(q - vec2(-0.3, 0.45), q - vec2(-0.3, 0.45)) * 7.0);
  liquidCol = mix(liquidCol, vec3(1.0), spec * 0.55);
  float bounce = exp(-dot(q - vec2(0.15, -0.65), q - vec2(0.15, -0.65)) * 6.0);
  liquidCol = mix(liquidCol, vec3(1.0), bounce * 0.25);

  float prog = clamp(u_pulse / 0.9, 0.0, 1.0);
  float ringR = u_pdir > 0.0 ? prog * 1.1 : 1.1 - prog * 1.1;
  float rq = (length(q) - ringR) / 0.13;
  float ring = exp(-rq * rq) * (1.0 - prog);
  vec3 ringCol = mix(clamp(pal(t * 0.1 + length(q) * 0.5), 0.0, 1.0), vec3(1.0), 0.1);
  liquidCol = mix(liquidCol, ringCol, ring * 0.85);
  liquidCol = mix(liquidCol, vec3(1.0), exp(-u_pulse * 7.0) * 0.5);

  vec3 blobCol = mix(vec3(1.0), liquidCol, clamp(u_sat * 1.4, 0.0, 1.0));
  float halo = exp(-max(ballD, 0.0) / 0.035) * (0.25 + 0.15 * u_hover) * u_sat;

  vec3 col = vec3(1.0);
  col = mix(col, tintB, halo * (1.0 - blobMask));
  col = mix(col, blobCol, blobMask);
  col += (hash(gl_FragCoord.xy + fract(t)) - 0.5) * 0.006;
  col = clamp(col, 0.0, 1.0);
  float alpha = 1.0 - min(col.r, min(col.g, col.b));
  gl_FragColor = vec4(col - (1.0 - alpha), alpha) * 0.8;
}
`;

const UNIFORMS = [
  "u_res", "u_time", "u_btime", "u_R", "u_sat", "u_hover", "u_pulse", "u_pdir", "u_p3",
  "u_a", "u_b", "u_c", "u_d",
] as const;

type UniformName = (typeof UNIFORMS)[number];

type AudioCtor = typeof AudioContext;

let audioCtx: AudioContext | null = null;

function getAudio(): AudioContext | null {
  const w = window as Window & { webkitAudioContext?: AudioCtor };
  const AC: AudioCtor | undefined = window.AudioContext ?? w.webkitAudioContext;
  if (!AC) return null;
  try {
    audioCtx = audioCtx ?? new AC();
  } catch {
    return null;
  }
  return audioCtx;
}

function note(ctx: AudioContext, f: number, s0: number, vol: number, dur: number): void {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  o.type = "sine";
  o.frequency.value = f;
  lp.type = "lowpass";
  lp.frequency.value = 1200;
  g.gain.setValueAtTime(0, s0);
  g.gain.linearRampToValueAtTime(vol, s0 + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, s0 + dur);
  o.connect(lp).connect(g).connect(ctx.destination);
  o.start(s0);
  o.stop(s0 + dur + 0.05);
}

async function playClick(up: boolean): Promise<void> {
  const ctx = getAudio();
  if (!ctx) return;
  if (ctx.state !== "running") {
    try {
      await ctx.resume();
    } catch {
      return;
    }
  }
  const t0 = ctx.currentTime + 0.02;
  (up ? [261.63, 392] : [392, 261.63]).forEach((f, i) => note(ctx, f, t0 + i * 0.1, 0.06, 1.2));
}

const RADIUS = 0.3;
const SATURATION = 0.55;
const SPEED = 0.85;

type OrbProps = {
  size?: number;
  className?: string;
};

function Orb({ size = 120, className }: OrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl) return;

    let p3 = false;
    const cs = gl as WebGLRenderingContext & { drawingBufferColorSpace?: PredefinedColorSpace };
    if ("drawingBufferColorSpace" in cs) {
      try {
        cs.drawingBufferColorSpace = "display-p3";
        p3 = cs.drawingBufferColorSpace === "display-p3";
      } catch {
        p3 = false;
      }
    }

    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    const fragSrc = hp && hp.precision > 0 ? FRAG : FRAG.replace("precision highp float;", "precision mediump float;");

    const compile = (type: number, code: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn(gl.getShaderInfoLog(shader));
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = {} as Record<UniformName, WebGLUniformLocation | null>;
    for (const name of UNIFORMS) U[name] = gl.getUniformLocation(prog, name);

    gl.uniform3fv(U.u_a, PALETTE.a);
    gl.uniform3fv(U.u_b, PALETTE.b);
    gl.uniform3fv(U.u_c, PALETTE.c);
    gl.uniform3fv(U.u_d, PALETTE.d);
    gl.uniform1f(U.u_R, RADIUS);
    gl.uniform1f(U.u_sat, SATURATION);
    gl.uniform1f(U.u_p3, p3 ? 1 : 0);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state = { time: 0, btime: 0, hover: 0, hovering: false, pulseStart: -1e9, pulseDir: -1, last: performance.now() };

    const onEnter = () => { state.hovering = true; };
    const onLeave = () => { state.hovering = false; };
    const onClick = () => {
      state.pulseStart = performance.now();
      state.pulseDir = -state.pulseDir;
      void playClick(state.pulseDir > 0);
    };
    canvas.addEventListener("pointerenter", onEnter);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);
    const primeAudio = () => { getAudio(); };
    window.addEventListener("pointerdown", primeAudio, { once: true, passive: true });

    let raf = 0;
    let visible = true;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const dt = Math.min((now - state.last) / 1000, 0.1);
      state.last = now;
      const motion = SPEED * (reduceMotion.matches ? 0.15 : 1);
      state.time += dt * motion;
      state.btime += dt * motion;
      state.hover += ((state.hovering ? 1 : 0) - state.hover) * 0.1;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.u_res, canvas.width, canvas.height);
      gl.uniform1f(U.u_time, state.time);
      gl.uniform1f(U.u_btime, state.btime);
      gl.uniform1f(U.u_hover, state.hover);
      gl.uniform1f(U.u_pulse, Math.min((now - state.pulseStart) / 1000, 100));
      gl.uniform1f(U.u_pdir, state.pulseDir);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      state.last = performance.now();
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerenter", onEnter);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      window.removeEventListener("pointerdown", primeAudio);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className ? `orb ${className}` : "orb"}
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}

export default Orb;
