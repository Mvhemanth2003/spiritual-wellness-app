"use client";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { artUrl, deities, deityById } from "@/data/library";
import type { DeityId } from "@/lib/api/types";
import { haloMarkup } from "./halo";
import { fragmentShader, vertexShader } from "./scene-shader";

export type Phase = "home" | "sharing" | "thinking" | "asking" | "verse";

/** Mist gathers while the person shares, and clears when the verse arrives. */
const mist: Record<Phase, number> = { home: 0.25, sharing: 0.7, thinking: 1, asking: 0.85, verse: 0 };
/** A phone on its side: god on the left, words on the right. globals.css uses the same query. */
const SIDEWAYS = "(orientation: landscape) and (max-height: 540px) and (min-width: 560px)";
const HALO_HEIGHT = 0.318;
const NUMBERS = ["A", "F", "S", "D", "M", "HZ", "SC", "DIM", "X"] as const;
const COLOURS = ["Z", "H", "G", "L"] as const;

type Props = {
  deity: DeityId;
  mode: "day" | "night";
  phase: Phase;
  /** The scrolling verse page. The scene dims as the reader moves into the text. */
  scroller?: RefObject<HTMLElement | null>;
  /** Which side a newly chosen deity arrives from. */
  from?: "left" | "right";
};

export function Scene({ deity, mode, phase, scroller, from }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const halo = useRef<SVGSVGElement>(null);
  const live = useRef({ deity, mode, phase });
  useEffect(() => {
    live.current = { deity, mode, phase };
  }, [deity, mode, phase]);

  const day = mode === "day";
  const haloHtml = useMemo(() => ({ __html: haloMarkup(deity, day) }), [deity, day]);
  const art = artUrl(deity, mode);
  // The neighbours load quietly, so a swipe never shows an empty seat.
  useEffect(() => {
    const at = deities.findIndex(({ id }) => id === deity);
    const timer = setTimeout(() => [1, -1].forEach((step) => (new Image().src = artUrl(deities[(at + step + deities.length) % deities.length]!.id, mode))), 600);
    return () => clearTimeout(timer);
  }, [deity, mode]);

  useEffect(() => {
    const surface = canvas.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sideways = window.matchMedia(SIDEWAYS);
    const gl = surface.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    const uniform: Record<string, WebGLUniformLocation | null> = {};
    let ready = false;

    const prepare = () => {
      if (!gl) return;
      const shader = (type: number, source: string) => {
        const made = gl.createShader(type)!;
        gl.shaderSource(made, source);
        gl.compileShader(made);
        return made;
      };
      const program = gl.createProgram()!;
      gl.attachShader(program, shader(gl.VERTEX_SHADER, vertexShader));
      gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragmentShader));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const corner = gl.getAttribLocation(program, "a");
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
      for (const name of ["R", "T", "CY", ...NUMBERS, ...COLOURS]) uniform[name] = gl.getUniformLocation(program, name);
      ready = true;
    };
    prepare();
    const lost = (event: Event) => {
      event.preventDefault();
      ready = false;
    };
    surface.addEventListener("webglcontextlost", lost);
    surface.addEventListener("webglcontextrestored", prepare);

    const now: Record<string, number> = {};
    const goal: Record<string, number> = {};
    let last = 0;
    let quality = 1;
    let slow = 0;
    let request = 0;

    const frame = (ms: number) => {
      request = requestAnimationFrame(frame);
      const time = ms / 1000;
      const elapsed = Math.min(0.12, time - last);
      last = time;
      const { deity: id, mode: look, phase: current } = live.current;
      const still = calm.matches;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const split = sideways.matches;
      const short = height < 620;
      const reading = current === "verse" && !split ? (scroller?.current?.scrollTop ?? 0) / height : 0;

      const { land, [look]: palette } = deityById(id);
      [goal.A, goal.F, goal.S] = land;
      goal.D = look === "day" ? 1 : 0;
      goal.M = mist[current];
      goal.HZ = split ? -0.34 : current === "verse" ? 0.13 : short ? 0 : -0.075;
      // Tall, narrow screens get a smaller figure, so the arms stay inside the edges.
      goal.SC = split ? 1.45 : current === "verse" ? 0.62 : Math.min(short ? 0.85 : 1, width / (height * 0.46));
      goal.X = split ? (-0.29 * width) / height : 0;
      goal.DIM = current === "verse" && !split ? Math.min(0.8, 0.18 + reading * 1.1) : 0;
      for (const name of COLOURS) palette[name].forEach((value, i) => (goal[name + i] = value));
      const first = now.A === undefined;
      const ease = first || still ? 1 : 1 - Math.exp(-elapsed * 2.1);
      for (const key in goal) now[key] = (now[key] ?? goal[key]!) + (goal[key]! - (now[key] ?? goal[key]!)) * ease;

      const scale = now.SC!;
      const centre = width / 2 + now.X! * height;
      const horizon = height * (0.5 - now.HZ!);
      const tall = height * 0.47 * scale;
      const size = tall / 440;
      if (figure.current) figure.current.style.transform = `translate(${(centre - 200 * size).toFixed(1)}px,${(horizon + tall * 0.055 - tall).toFixed(1)}px) scale(${size})`;
      const ring = (height * scale * 0.172) / 193;
      if (halo.current) halo.current.style.transform = `translate(${(centre - 200 * ring).toFixed(1)}px,${(horizon - height * HALO_HEIGHT * scale - 200 * ring).toFixed(1)}px) scale(${ring})`;
      if (stage.current) stage.current.style.opacity = String(1 - Math.min(0.85, reading * 1.6));

      if (!ready || !gl) return;
      // Cheaper phones get a softer picture instead of a slower one.
      slow = elapsed > 0.03 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40 && quality > 0.5) {
        quality -= 0.2;
        slow = 0;
      }
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5) * (width > 900 ? 0.7 : 0.85) * quality;
      const w = Math.max(1, Math.round(width * ratio));
      const h = Math.max(1, Math.round(height * ratio));
      if (surface.width !== w || surface.height !== h) {
        surface.width = w;
        surface.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uniform.R!, w, h);
      gl.uniform1f(uniform.T!, still ? 20 : (time % 3600) + 20);
      gl.uniform1f(uniform.CY!, HALO_HEIGHT);
      for (const name of NUMBERS) gl.uniform1f(uniform[name]!, now[name]!);
      for (const name of COLOURS) gl.uniform3f(uniform[name]!, now[name + 0]!, now[name + 1]!, now[name + 2]!);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    request = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(request);
      surface.removeEventListener("webglcontextlost", lost);
      surface.removeEventListener("webglcontextrestored", prepare);
    };
  }, [scroller]);

  return (
    <div className="scene" data-phase={phase} aria-hidden="true">
      <canvas ref={canvas} />
      <div ref={stage} className="stage">
        <svg ref={halo} className="halo" width="400" height="400" viewBox="-200 -200 400 400" dangerouslySetInnerHTML={haloHtml} />
        <div ref={figure} className="figure">
          <div className="drag">
            <div key={deity} className="layers" data-from={from}>
              {["reflection", "veiled", "clear"].map((layer) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={layer} className={layer} src={art} alt="" width={460} height={500} draggable={false} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
