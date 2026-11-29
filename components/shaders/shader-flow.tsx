"use client";

import { Mesh, Program, Renderer, Transform, Triangle } from "ogl";
import { useEffect, useRef, type ReactNode } from "react";

export type ShaderFlowProps = {
  className?: string;
  flowSpeed?: [number, number];
  iterations?: number;
  scale?: number;
  brightness?: number;
  colorLowA?: [number, number, number];
  colorHighA?: [number, number, number];
  fadeRx?: number;
  fadeRy?: number;
  fadeCx?: number;
  fadeCy?: number;
};

const VS = `attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}`;

const FS = `precision highp float;
uniform vec2 uR;
uniform float uT;
uniform vec2 uV;
uniform float uS;
uniform float uTw;
uniform float uDe;
uniform float uMs;
uniform float uB;
uniform int uIt;
uniform vec3 uColorLow;
uniform vec3 uColorHigh;
uniform vec3 uBgColor;
uniform vec4 uFadeShape;

float h(vec2 p){
  return sin(p.x+sin(p.y+uT*uV.x))*sin(p.y*p.x*0.1+uT*uV.y);
}

float fadeAlpha(float d){
  float t=clamp(1.0-d,0.0,1.0);
  return t*t*(3.0-2.0*t);
}

void main(){
  vec2 frag=gl_FragCoord.xy/uR;
  vec2 p=frag-0.5;
  p.x*=uR.x/uR.y;
  p*=uS;

  float ms=uT*uMs*0.1;
  vec2 d=vec2(sin(ms),cos(ms))*0.1;
  float kt=uTw*0.01;
  float kd=1.0/uDe;

  vec2 e=vec2(0.05,0.);
  vec2 r=vec2(0.);
  for(int i=0;i<24;i++){
    if(i>=uIt)break;
    float a=h(p);
    float b=h(p+e.xy);
    float c=h(p+e.yx);
    vec2 q=vec2(b-a,c-a)*20.;
    p+=vec2(-q.y,q.x)*kt+q*kd+d;
    r=q;
  }

  float t=clamp(length(r)*0.5,0.0,1.0);
  vec3 col=mix(uColorLow,uColorHigh,t)*uB;

  vec2 ndc=vec2(frag.x,1.0-frag.y);
  float aspect=uR.x/uR.y;
  float dx=((ndc.x-uFadeShape.x)*aspect)/uFadeShape.z;
  float dy=(ndc.y-uFadeShape.y)/uFadeShape.w;
  float fa=fadeAlpha(sqrt(dx*dx+dy*dy));

  vec3 outColor=mix(uBgColor,col,fa);
  gl_FragColor=vec4(outColor,1.0);
}`;

const D = {
  flowSpeed: [0.1, 0.2] as [number, number],
  iterations: 14,
  scale: 6,
  brightness: 1,
  colorLowA: [0.18, 0.2, 0.3] as [number, number, number],
  colorHighA: [0.55, 0.38, 0.32] as [number, number, number],
  fadeRx: 1.4,
  fadeRy: 0.6,
  fadeCx: 0.5,
  fadeCy: 0.0,
};

function parseColor(input: string): [number, number, number] | null {
  const s = input.trim();
  if (s.startsWith("#")) {
    let hex = s.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((c) => c + c)
        .join("");
    }
    if (hex.length !== 6) return null;
    const n = parseInt(hex, 16);
    if (Number.isNaN(n)) return null;
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const m = s.match(/(\d+(?:\.\d+)?)/g);
  if (!m || m.length < 3) return null;
  return [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255];
}

function readBgColor(el: HTMLElement): [number, number, number] {
  const styles = getComputedStyle(el);
  const varVal = styles.getPropertyValue("--background").trim();
  const parsed = varVal ? parseColor(varVal) : null;
  if (parsed) return parsed;
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:absolute;width:0;height:0;background:var(--background);";
  el.appendChild(probe);
  const raw = getComputedStyle(probe).backgroundColor;
  el.removeChild(probe);
  return parseColor(raw) ?? [1, 1, 1];
}

export function ShaderFlow(props: ShaderFlowProps): ReactNode {
  const ref = useRef<HTMLDivElement | null>(null);
  const pr = useRef(props);
  const syncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pr.current = props;
    syncRef.current?.();
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const r = new Renderer({
      dpr: Math.min(window.devicePixelRatio || 1, 1),
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    const gl = r.gl;
    gl.canvas.style.width = "100%";
    gl.canvas.style.height = "100%";
    gl.canvas.style.display = "block";

    const uR: [number, number] = [1, 1];
    const uV: [number, number] = [...D.flowSpeed];
    const uColorLow: [number, number, number] = [...D.colorLowA];
    const uColorHigh: [number, number, number] = [...D.colorHighA];
    const uBgColor: [number, number, number] = readBgColor(
      document.documentElement
    );
    const uFadeShape: [number, number, number, number] = [
      D.fadeCx,
      D.fadeCy,
      D.fadeRx,
      D.fadeRy,
    ];

    const geo = new Triangle(gl);
    const p = new Program(gl, {
      vertex: VS,
      fragment: FS,
      uniforms: {
        uT: { value: 0 },
        uR: { value: uR },
        uV: { value: uV },
        uS: { value: D.scale },
        uTw: { value: 50 },
        uDe: { value: 200 },
        uMs: { value: 2.5 },
        uB: { value: D.brightness },
        uIt: { value: D.iterations },
        uColorLow: { value: uColorLow },
        uColorHigh: { value: uColorHigh },
        uBgColor: { value: uBgColor },
        uFadeShape: { value: uFadeShape },
      },
    });

    if (!p.uniformLocations) {
      console.error("Shader link failed", {
        v: gl.getShaderInfoLog(p.vertexShader),
        f: gl.getShaderInfoLog(p.fragmentShader),
      });
      p.remove();
      geo.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return;
    }

    el.appendChild(gl.canvas);

    const mesh = new Mesh(gl, { geometry: geo, program: p });
    const scene = new Transform();
    mesh.setParent(scene);

    let alive = true;
    let raf = 0;
    let hasSize = false;
    let visible = document.visibilityState === "visible";
    let onScreen = true;
    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery?.matches ?? false;
    const t0 = performance.now();

    const lastSynced = {
      vx: NaN,
      vy: NaN,
      scale: NaN,
      brightness: NaN,
      iterations: NaN,
      low0: NaN,
      low1: NaN,
      low2: NaN,
      high0: NaN,
      high1: NaN,
      high2: NaN,
      fadeCx: NaN,
      fadeCy: NaN,
      fadeRx: NaN,
      fadeRy: NaN,
    };

    const sync = (): boolean => {
      const c = pr.current;
      const flowSpeed = c.flowSpeed ?? D.flowSpeed;
      const vx = flowSpeed[0];
      const vy = flowSpeed[1];
      const scale = c.scale ?? D.scale;
      const brightness = c.brightness ?? D.brightness;
      const iterations = c.iterations ?? D.iterations;
      const colorLow = c.colorLowA ?? D.colorLowA;
      const low0 = colorLow[0];
      const low1 = colorLow[1];
      const low2 = colorLow[2];
      const colorHigh = c.colorHighA ?? D.colorHighA;
      const high0 = colorHigh[0];
      const high1 = colorHigh[1];
      const high2 = colorHigh[2];
      const fadeCx = c.fadeCx ?? D.fadeCx;
      const fadeCy = c.fadeCy ?? D.fadeCy;
      const fadeRx = c.fadeRx ?? D.fadeRx;
      const fadeRy = c.fadeRy ?? D.fadeRy;

      let changed = false;

      if (vx !== lastSynced.vx || vy !== lastSynced.vy) {
        lastSynced.vx = vx;
        lastSynced.vy = vy;
        uV[0] = vx;
        uV[1] = vy;
        changed = true;
      }
      if (scale !== lastSynced.scale) {
        lastSynced.scale = scale;
        p.uniforms.uS.value = scale;
        changed = true;
      }
      if (brightness !== lastSynced.brightness) {
        lastSynced.brightness = brightness;
        p.uniforms.uB.value = brightness;
        changed = true;
      }
      if (iterations !== lastSynced.iterations) {
        lastSynced.iterations = iterations;
        p.uniforms.uIt.value = iterations;
        changed = true;
      }
      if (
        low0 !== lastSynced.low0 ||
        low1 !== lastSynced.low1 ||
        low2 !== lastSynced.low2
      ) {
        lastSynced.low0 = low0;
        lastSynced.low1 = low1;
        lastSynced.low2 = low2;
        uColorLow[0] = low0;
        uColorLow[1] = low1;
        uColorLow[2] = low2;
        changed = true;
      }
      if (
        high0 !== lastSynced.high0 ||
        high1 !== lastSynced.high1 ||
        high2 !== lastSynced.high2
      ) {
        lastSynced.high0 = high0;
        lastSynced.high1 = high1;
        lastSynced.high2 = high2;
        uColorHigh[0] = high0;
        uColorHigh[1] = high1;
        uColorHigh[2] = high2;
        changed = true;
      }
      if (
        fadeCx !== lastSynced.fadeCx ||
        fadeCy !== lastSynced.fadeCy ||
        fadeRx !== lastSynced.fadeRx ||
        fadeRy !== lastSynced.fadeRy
      ) {
        lastSynced.fadeCx = fadeCx;
        lastSynced.fadeCy = fadeCy;
        lastSynced.fadeRx = fadeRx;
        lastSynced.fadeRy = fadeRy;
        uFadeShape[0] = fadeCx;
        uFadeShape[1] = fadeCy;
        uFadeShape[2] = fadeRx;
        uFadeShape[3] = fadeRy;
        changed = true;
      }

      return changed;
    };

    const pause = (): void => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const tick = (): void => {
      raf = 0;
      if (!alive || !visible || !onScreen || prefersReducedMotion) return;
      if (hasSize) {
        p.uniforms.uT.value = (performance.now() - t0) / 1000;
        r.render({ scene });
      }
      raf = requestAnimationFrame(tick);
    };

    const wake = (): void => {
      if (!alive || raf || !visible || !onScreen || prefersReducedMotion) {
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const onResize = (): void => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w === 0 || h === 0) {
        hasSize = false;
        return;
      }
      hasSize = true;
      r.setSize(w, h);
      uR[0] = gl.drawingBufferWidth;
      uR[1] = gl.drawingBufferHeight;
      if (prefersReducedMotion && visible && onScreen) {
        r.render({ scene });
      } else {
        wake();
      }
    };

    syncRef.current = (): void => {
      if (sync() && hasSize && prefersReducedMotion && visible && onScreen) {
        r.render({ scene });
      }
    };

    const syncBg = (): void => {
      const next = readBgColor(document.documentElement);
      if (
        next[0] === uBgColor[0] &&
        next[1] === uBgColor[1] &&
        next[2] === uBgColor[2]
      ) {
        return;
      }
      uBgColor[0] = next[0];
      uBgColor[1] = next[1];
      uBgColor[2] = next[2];
      if (hasSize && prefersReducedMotion && visible && onScreen) {
        r.render({ scene });
      }
    };

    const onVisibility = (): void => {
      visible = document.visibilityState === "visible";
      if (visible) wake();
      else pause();
    };

    const onMotionChange = (event: MediaQueryListEvent): void => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) pause();
      else wake();
    };

    sync();
    onResize();
    if (hasSize) r.render({ scene });

    const ro = new ResizeObserver(onResize);
    ro.observe(el);
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery?.addEventListener("change", onMotionChange);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) onScreen = e.isIntersecting;
        if (onScreen) {
          if (hasSize && prefersReducedMotion && visible) {
            r.render({ scene });
          } else {
            wake();
          }
        } else {
          pause();
        }
      },
      { rootMargin: "100px" }
    );
    io.observe(el);

    const themeObserver = new MutationObserver(syncBg);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    });

    wake();

    return () => {
      alive = false;
      syncRef.current = null;
      pause();
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      motionQuery?.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
      p.remove();
      geo.remove();
      if (gl.canvas.parentElement === el) el.removeChild(gl.canvas);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={props.className ?? "absolute inset-0 h-full w-full grayscale"}
    />
  );
}
