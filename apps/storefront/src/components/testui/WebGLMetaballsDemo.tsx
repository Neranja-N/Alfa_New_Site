"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, Cpu, Gauge } from "lucide-react";

type PresetKey = "alfaAmber" | "alfaCyan" | "moody" | "neon";

interface ShaderPreset {
  label: string;
  bg: [number, number, number];
  sphere: [number, number, number];
  light: [number, number, number];
  glow: [number, number, number];
  smoothness: number;
  specular: number;
  sphereCount: number;
}

const PRESETS: Record<PresetKey, ShaderPreset> = {
  alfaAmber: {
    label: "Alfa Obsidian & Amber",
    bg: [0.024, 0.043, 0.094],
    sphere: [0.02, 0.035, 0.075],
    light: [0.95, 0.64, 0.12],
    glow: [0.95, 0.64, 0.12],
    smoothness: 0.36,
    specular: 1.9,
    sphereCount: 6,
  },
  alfaCyan: {
    label: "Alfa Cyber Cyan",
    bg: [0.024, 0.043, 0.094],
    sphere: [0.015, 0.04, 0.09],
    light: [0.22, 0.74, 0.97],
    glow: [0.2, 0.83, 0.6],
    smoothness: 0.42,
    specular: 1.8,
    sphereCount: 6,
  },
  moody: {
    label: "Original Demo (Moody)",
    bg: [0.02, 0.02, 0.02],
    sphere: [0.0, 0.0, 0.0],
    light: [1.0, 1.0, 1.0],
    glow: [1.0, 1.0, 1.0],
    smoothness: 0.32,
    specular: 1.8,
    sphereCount: 6,
  },
  neon: {
    label: "Original Demo (Neon)",
    bg: [0.0, 0.02, 0.02],
    sphere: [0.0, 0.03, 0.03],
    light: [0.0, 1.0, 0.8],
    glow: [0.0, 1.0, 0.67],
    smoothness: 0.55,
    specular: 2.0,
    sphereCount: 7,
  },
};

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uCursorSphere;
uniform float uCursorRadius;
uniform int uSphereCount;
uniform int uMaxSteps;
uniform float uSmoothness;
uniform float uSpecularIntensity;
uniform vec3 uBgColor;
uniform vec3 uSphereColor;
uniform vec3 uLightColor;
uniform vec3 uGlowColor;

varying vec2 vUv;

const float PI = 3.14159265359;
const float EPSILON = 0.002;
const float MAX_DIST = 12.0;

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float sdSphere(vec3 p, float r) {
  return length(p) - r;
}

vec3 screenToWorld(vec2 normalizedPos) {
  vec2 uv = normalizedPos * 2.0 - 1.0;
  uv.x *= uResolution.x / max(uResolution.y, 1.0);
  return vec3(uv * 2.0, 0.0);
}

float sceneSDF(vec3 pos) {
  float result = MAX_DIST;

  // Corner anchor blobs (from docs/background-effect)
  vec3 tl = screenToWorld(vec2(0.09, 0.90));
  vec3 stl = screenToWorld(vec2(0.24, 0.72));
  vec3 br = screenToWorld(vec2(0.91, 0.10));
  vec3 sbr = screenToWorld(vec2(0.74, 0.26));

  float topGroup = smin(sdSphere(pos - tl, 0.78), sdSphere(pos - stl, 0.28), 0.42);
  float botGroup = smin(sdSphere(pos - br, 0.78), sdSphere(pos - sbr, 0.28), 0.42);

  float t = uTime * 0.65;
  for (int i = 0; i < 8; i++) {
    if (i >= uSphereCount) break;
    float fi = float(i);
    float speed = 0.42 + fi * 0.12;
    float radius = 0.14 + mod(fi, 3.0) * 0.06;
    float orbit = 0.42 + mod(fi, 3.0) * 0.2;
    float phase = fi * PI * 0.37;

    vec3 offset = vec3(
      sin(t * speed + phase) * orbit * 1.1,
      cos(t * speed * 0.8 + phase * 1.3) * orbit * 0.68,
      sin(t * 0.55 + phase) * 0.28
    );

    vec3 toCursor = uCursorSphere - offset;
    float cDist = length(toCursor);
    if (cDist < 1.35 && cDist > 0.001) {
      float pull = (1.0 - cDist / 1.35) * 0.34;
      offset += normalize(toCursor) * pull;
    }

    float blend = 0.08;
    if (cDist < 1.35) {
      float inf = 1.0 - (cDist / 1.35);
      blend = mix(0.08, uSmoothness, inf * inf);
    }

    result = smin(result, sdSphere(pos - offset, radius), blend);
  }

  float cursorBall = sdSphere(pos - uCursorSphere, uCursorRadius);
  result = smin(result, topGroup, 0.32);
  result = smin(result, botGroup, 0.32);
  result = smin(result, cursorBall, uSmoothness);
  return result;
}

vec3 calcNormal(vec3 p) {
  float e = 0.0025;
  return normalize(vec3(
    sceneSDF(p + vec3(e, 0.0, 0.0)) - sceneSDF(p - vec3(e, 0.0, 0.0)),
    sceneSDF(p + vec3(0.0, e, 0.0)) - sceneSDF(p - vec3(0.0, e, 0.0)),
    sceneSDF(p + vec3(0.0, 0.0, e)) - sceneSDF(p - vec3(0.0, 0.0, e))
  ));
}

void main() {
  vec2 uv = vUv * 2.0 - 1.0;
  uv.x *= uResolution.x / max(uResolution.y, 1.0);

  vec3 ro = vec3(uv * 2.0, -1.6);
  vec3 rd = vec3(0.0, 0.0, 1.0);

  float t = 0.0;
  bool hit = false;
  for (int i = 0; i < 40; i++) {
    if (i >= uMaxSteps) break;
    float d = sceneSDF(ro + rd * t);
    if (d < EPSILON) {
      hit = true;
      break;
    }
    if (t > 4.5) break;
    t += d * 0.95;
  }

  vec3 col = uBgColor;

  // Ambient cursor glow on background
  vec3 worldPixel = vec3(uv * 2.0, 0.0);
  float bgDist = length(worldPixel.xy - uCursorSphere.xy);
  float cursorGlow = exp(-bgDist * 1.4) * 0.24;
  col += uGlowColor * cursorGlow;

  if (hit) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 viewDir = -rd;
    vec3 lightDir = normalize(vec3(0.8, 1.0, -0.7));

    float diff = max(dot(n, lightDir), 0.0);
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(dot(n, halfVec), 0.0), 14.0) * uSpecularIntensity;
    float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 1.7);

    vec3 shade = uSphereColor * 0.4;
    shade += uLightColor * diff * 0.55;
    shade += uLightColor * spec * 0.65;
    shade += uGlowColor * fresnel * 0.6;

    float cDist = length(p - uCursorSphere);
    if (cDist < uCursorRadius + 0.55) {
      float hl = 1.0 - smoothstep(0.0, uCursorRadius + 0.55, cDist);
      shade += uGlowColor * hl * 0.35;
    }

    col = mix(col, shade, 0.95);
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

export function WebGLMetaballsDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [presetKey, setPresetKey] = useState<PresetKey>("alfaAmber");
  const [quality, setQuality] = useState<"lite" | "high">("lite");
  const [fps, setFps] = useState(60);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  const presetRef = useRef<ShaderPreset>(PRESETS.alfaAmber);
  const qualityRef = useRef<"lite" | "high">("lite");

  useEffect(() => {
    presetRef.current = PRESETS[presetKey];
  }, [presetKey]);

  useEffect(() => {
    qualityRef.current = quality;
  }, [quality]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "default" });
    if (!gl) {
      setWebglUnsupported(true);
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      setWebglUnsupported(true);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setWebglUnsupported(true);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      uTime: gl.getUniformLocation(prog, "uTime"),
      uResolution: gl.getUniformLocation(prog, "uResolution"),
      uCursorSphere: gl.getUniformLocation(prog, "uCursorSphere"),
      uCursorRadius: gl.getUniformLocation(prog, "uCursorRadius"),
      uSphereCount: gl.getUniformLocation(prog, "uSphereCount"),
      uMaxSteps: gl.getUniformLocation(prog, "uMaxSteps"),
      uSmoothness: gl.getUniformLocation(prog, "uSmoothness"),
      uSpecularIntensity: gl.getUniformLocation(prog, "uSpecularIntensity"),
      uBgColor: gl.getUniformLocation(prog, "uBgColor"),
      uSphereColor: gl.getUniformLocation(prog, "uSphereColor"),
      uLightColor: gl.getUniformLocation(prog, "uLightColor"),
      uGlowColor: gl.getUniformLocation(prog, "uGlowColor"),
    };

    let width = 1;
    let height = 1;
    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = qualityRef.current === "lite" ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };
    resize();

    const target = { x: 0.5, y: 0.5 };
    const current = { x: 0.5, y: 0.5 };
    const onMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      target.x = (e.clientX - rect.left) / Math.max(rect.width, 1);
      target.y = 1 - (e.clientY - rect.top) / Math.max(rect.height, 1);
    };

    container.addEventListener("mousemove", onMove);
    window.addEventListener("resize", resize);

    let visible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    let raf = 0;
    const startTime = performance.now();
    let frames = 0;
    let lastFps = performance.now();

    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      if (!visible) return;

      frames++;
      if (now - lastFps >= 600) {
        setFps(Math.round((frames * 1000) / (now - lastFps)));
        frames = 0;
        lastFps = now;
      }

      current.x += (target.x - current.x) * 0.08;
      current.y += (target.y - current.y) * 0.08;

      const aspect = width / Math.max(height, 1);
      const cx = (current.x * 2 - 1) * aspect * 2.0;
      const cy = (current.y * 2 - 1) * 2.0;

      const p = presetRef.current;
      const steps = qualityRef.current === "lite" ? 16 : 36;

      gl.uniform1f(loc.uTime, (now - startTime) * 0.001);
      gl.uniform2f(loc.uResolution, width, height);
      gl.uniform3f(loc.uCursorSphere, cx, cy, 0.0);
      gl.uniform1f(loc.uCursorRadius, 0.24);
      gl.uniform1i(loc.uSphereCount, p.sphereCount);
      gl.uniform1i(loc.uMaxSteps, steps);
      gl.uniform1f(loc.uSmoothness, p.smoothness);
      gl.uniform1f(loc.uSpecularIntensity, p.specular);
      gl.uniform3fv(loc.uBgColor, p.bg);
      gl.uniform3fv(loc.uSphereColor, p.sphere);
      gl.uniform3fv(loc.uLightColor, p.light);
      gl.uniform3fv(loc.uGlowColor, p.glow);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      container.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", resize);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [quality]);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#060b18] min-h-[400px] p-6 sm:p-10 flex flex-col justify-between"
    >
      {!webglUnsupported ? (
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">
          WebGL is disabled in this browser — fallback background active.
        </div>
      )}

      {/* Top Controls */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/15 bg-black/55 backdrop-blur-xl p-1 text-[11px]">
          {(Object.keys(PRESETS) as PresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPresetKey(key)}
              className={`rounded-lg px-2.5 py-1 font-medium transition cursor-pointer ${
                presetKey === key ? "bg-amber-400 text-slate-950 font-bold" : "text-slate-300 hover:text-white"
              }`}
            >
              {PRESETS[key].label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setQuality((q) => (q === "lite" ? "high" : "lite"))}
            className="rounded-xl border border-white/15 bg-black/55 backdrop-blur-xl px-3 py-1.5 text-[11px] font-mono text-cyan-300 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Gauge className="h-3.5 w-3.5" />
            {quality === "lite" ? "Lite (16-step • 1x DPR)" : "Full (36-step • 1.5x DPR)"}
          </button>
          <span className="rounded-xl border border-white/15 bg-black/55 backdrop-blur-xl px-3 py-1.5 text-[11px] font-mono text-amber-300 inline-flex items-center gap-1">
            <Activity className="h-3.5 w-3.5" /> {fps} FPS
          </span>
        </div>
      </div>

      {/* Foreground Glass Card Test */}
      <div className="relative z-10 my-8 max-w-xl glass-panel rounded-2xl p-6 space-y-3">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-amber-300">
          <Cpu className="h-3.5 w-3.5" /> Adapted from docs/background-effect/demo.js
        </div>
        <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
          Liquid Metallic Metaballs — Hero-Scoped Test
        </h3>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          Move your cursor around this container to pull and merge the 3D spheres. Notice how running this via{" "}
          <strong className="text-white">pure native WebGL</strong> requires <strong>zero Three.js npm install</strong>{" "}
          and auto-pauses when scrolled out of view. Compare its smoothness and brand feel against Option 1 above!
        </p>
      </div>

      <div className="relative z-10 text-[11px] font-mono text-slate-300/80">
        Engine: Native WebGL Fragment Shader (0 KB external libraries) • Auto-pauses off-screen via IntersectionObserver
      </div>
    </div>
  );
}
