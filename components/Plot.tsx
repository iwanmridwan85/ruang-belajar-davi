"use client";

import type { Visual } from "@/lib/types";
import MathText from "./MathText";

type PlotV = Extract<Visual, { kind: "plot" }>;

const PALETTE: Record<string, string> = {
  cy: "#0891b2",
  vi: "#7c3aed",
  gr: "#059669",
  am: "#d97706",
  pk: "#db2777",
  no: "#e11d48",
};
const DEFAULT_COLORS = ["#0891b2", "#7c3aed", "#059669", "#d97706", "#db2777"];

function col(c: string | undefined, fallback: string): string {
  if (!c) return fallback;
  if (PALETTE[c]) return PALETTE[c];
  if (/^#|^rgb|^hsl/i.test(c)) return c; // hex/rgb literal
  return fallback; // kode warna tak dikenal (mis. typo) → pakai fallback
}

// Kompilasi ekspresi JS dalam x, mis. "x*x - 4*x". Aman untuk konten tepercaya (lokal).
function compile(fn: string): ((x: number) => number) | null {
  try {
    // eslint-disable-next-line no-new-func
    const f = new Function("x", `"use strict"; const {sin,cos,tan,exp,log,sqrt,abs,pow,PI,E}=Math; return (${fn});`) as (
      x: number
    ) => number;
    // uji cepat
    const t = f(1);
    if (typeof t !== "number") return null;
    return f;
  } catch {
    return null;
  }
}

function niceStep(rough: number): number {
  if (!isFinite(rough) || rough <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(rough)));
  const n = rough / p;
  const step = n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10;
  return step * p;
}

function fmt(n: number): string {
  if (Math.abs(n) < 1e-9) return "0";
  const r = Math.round(n * 100) / 100;
  return String(r);
}

const VW = 420;
const VH = 300;
const PAD = { l: 40, r: 14, t: 14, b: 30 };
const PW = VW - PAD.l - PAD.r;
const PH = VH - PAD.t - PAD.b;
const N = 260; // sampel per kurva

export default function Plot({ v }: { v: PlotV }) {
  const [xmin, xmax] = v.xRange;
  const curves = v.curves || []; // plot bisa hanya berisi titik, tanpa kurva
  const compiled = curves.map((c) => ({ ...c, f: compile(c.fn) }));

  // Tentukan yRange
  let ymin: number, ymax: number;
  if (v.yRange) {
    [ymin, ymax] = v.yRange;
  } else {
    const ys: number[] = [];
    for (const c of compiled) {
      if (!c.f) continue;
      for (let i = 0; i <= N; i++) {
        const x = xmin + ((xmax - xmin) * i) / N;
        const y = c.f(x);
        if (isFinite(y)) ys.push(y);
      }
    }
    for (const p of v.points || []) if (isFinite(p.y)) ys.push(p.y);
    if (ys.length) {
      ymin = Math.min(...ys);
      ymax = Math.max(...ys);
      const pad = (ymax - ymin) * 0.12 || 1;
      ymin -= pad;
      ymax += pad;
    } else {
      ymin = -5;
      ymax = 5;
    }
  }
  if (ymax - ymin < 1e-9) {
    ymin -= 1;
    ymax += 1;
  }

  const sx = (x: number) => PAD.l + ((x - xmin) / (xmax - xmin)) * PW;
  const sy = (y: number) => PAD.t + ((ymax - y) / (ymax - ymin)) * PH;

  // Grid ticks
  const xStep = niceStep((xmax - xmin) / 6);
  const yStep = niceStep((ymax - ymin) / 6);
  const xticks: number[] = [];
  for (let t = Math.ceil(xmin / xStep) * xStep; t <= xmax + 1e-9; t += xStep)
    xticks.push(t);
  const yticks: number[] = [];
  for (let t = Math.ceil(ymin / yStep) * yStep; t <= ymax + 1e-9; t += yStep)
    yticks.push(t);

  // Sumbu (di 0 kalau ada dalam rentang, kalau tidak di tepi)
  const axisX = 0 >= xmin && 0 <= xmax ? sx(0) : PAD.l;
  const axisY = 0 >= ymin && 0 <= ymax ? sy(0) : PAD.t + PH;

  function pathFor(f: (x: number) => number): string {
    let d = "";
    let prevPy: number | null = null;
    for (let i = 0; i <= N; i++) {
      const x = xmin + ((xmax - xmin) * i) / N;
      const y = f(x);
      if (!isFinite(y)) {
        prevPy = null;
        continue;
      }
      const py = sy(y);
      // deteksi lompatan (asimtot): putus garis
      if (prevPy !== null && Math.abs(py - prevPy) > PH * 1.4) {
        prevPy = py;
        d += ` M ${sx(x).toFixed(1)} ${py.toFixed(1)}`;
        continue;
      }
      d += `${prevPy === null ? " M" : " L"} ${sx(x).toFixed(1)} ${py.toFixed(1)}`;
      prevPy = py;
    }
    return d.trim();
  }

  // Area (arsir integral)
  let areaPath = "";
  let areaColor = "";
  if (v.area) {
    const f = compile(v.area.fn);
    if (f) {
      const a = Math.max(v.area.from, xmin);
      const b = Math.min(v.area.to, xmax);
      const M = 120;
      const yBase = Math.min(Math.max(0, ymin), ymax);
      let d = `M ${sx(a).toFixed(1)} ${sy(yBase).toFixed(1)}`;
      for (let i = 0; i <= M; i++) {
        const x = a + ((b - a) * i) / M;
        const y = f(x);
        const yy = isFinite(y) ? y : yBase;
        d += ` L ${sx(x).toFixed(1)} ${sy(yy).toFixed(1)}`;
      }
      d += ` L ${sx(b).toFixed(1)} ${sy(yBase).toFixed(1)} Z`;
      areaPath = d;
      areaColor = col(v.area.color, "#0891b2");
    }
  }

  // Garis singgung
  let tangentLine: { x1: number; y1: number; x2: number; y2: number; dot: { x: number; y: number } } | null =
    null;
  let tangentColor = "";
  if (v.tangent) {
    const f = compile(v.tangent.fn);
    if (f) {
      const a = v.tangent.at;
      const h = (xmax - xmin) / 2000;
      const slope = (f(a + h) - f(a - h)) / (2 * h);
      const y0 = f(a);
      if (isFinite(slope) && isFinite(y0)) {
        const yL = y0 + slope * (xmin - a);
        const yR = y0 + slope * (xmax - a);
        tangentLine = {
          x1: sx(xmin),
          y1: sy(yL),
          x2: sx(xmax),
          y2: sy(yR),
          dot: { x: sx(a), y: sy(y0) },
        };
        tangentColor = col(v.tangent.color, "#d97706");
      }
    }
  }

  return (
    <div className="plot">
      <svg viewBox={`0 0 ${VW} ${VH}`} width="100%" role="img">
        {/* grid */}
        {xticks.map((t, i) => (
          <line
            key={`gx${i}`}
            x1={sx(t)}
            y1={PAD.t}
            x2={sx(t)}
            y2={PAD.t + PH}
            stroke="rgba(15,23,42,0.06)"
          />
        ))}
        {yticks.map((t, i) => (
          <line
            key={`gy${i}`}
            x1={PAD.l}
            y1={sy(t)}
            x2={PAD.l + PW}
            y2={sy(t)}
            stroke="rgba(15,23,42,0.06)"
          />
        ))}

        {/* area */}
        {areaPath && (
          <path d={areaPath} fill={areaColor} fillOpacity={0.22} stroke="none" />
        )}

        {/* sumbu */}
        <line
          x1={PAD.l}
          y1={axisY}
          x2={PAD.l + PW}
          y2={axisY}
          stroke="rgba(15,23,42,0.4)"
          strokeWidth={1}
        />
        <line
          x1={axisX}
          y1={PAD.t}
          x2={axisX}
          y2={PAD.t + PH}
          stroke="rgba(15,23,42,0.4)"
          strokeWidth={1}
        />

        {/* label ticks */}
        {xticks.map((t, i) =>
          Math.abs(t) < 1e-9 ? null : (
            <text
              key={`tx${i}`}
              x={sx(t)}
              y={axisY + 13}
              fill="#475569"
              fontSize={9}
              textAnchor="middle"
            >
              {fmt(t)}
            </text>
          )
        )}
        {yticks.map((t, i) =>
          Math.abs(t) < 1e-9 ? null : (
            <text
              key={`ty${i}`}
              x={axisX - 4}
              y={sy(t) + 3}
              fill="#475569"
              fontSize={9}
              textAnchor="end"
            >
              {fmt(t)}
            </text>
          )
        )}

        {/* tangent */}
        {tangentLine && (
          <>
            <line
              x1={tangentLine.x1}
              y1={tangentLine.y1}
              x2={tangentLine.x2}
              y2={tangentLine.y2}
              stroke={tangentColor}
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
            <circle
              cx={tangentLine.dot.x}
              cy={tangentLine.dot.y}
              r={3.5}
              fill={tangentColor}
            />
          </>
        )}

        {/* curves */}
        {compiled.map((c, i) =>
          c.f ? (
            <path
              key={`c${i}`}
              d={pathFor(c.f)}
              fill="none"
              stroke={col(c.color, DEFAULT_COLORS[i % DEFAULT_COLORS.length])}
              strokeWidth={2}
              strokeDasharray={c.dashed ? "5 4" : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ) : null
        )}

        {/* points */}
        {(v.points || []).map((p, i) => (
          <g key={`p${i}`}>
            <circle cx={sx(p.x)} cy={sy(p.y)} r={3.8} fill={col(p.color, "#db2777")} />
            {p.label && (
              <text
                x={sx(p.x) + 6}
                y={sy(p.y) - 6}
                fill="#0f172a"
                fontSize={9.5}
              >
                {p.label}
              </text>
            )}
          </g>
        ))}

        {/* axis labels */}
        {v.xLabel && (
          <text x={PAD.l + PW} y={axisY - 5} fill="#475569" fontSize={10} textAnchor="end">
            {v.xLabel}
          </text>
        )}
        {v.yLabel && (
          <text x={axisX + 6} y={PAD.t + 8} fill="#475569" fontSize={10}>
            {v.yLabel}
          </text>
        )}
      </svg>

      {/* legenda */}
      {curves.some((c) => c.label) && (
        <div className="plot-legend">
          {compiled.map((c, i) =>
            c.label ? (
              <span key={i} className="leg">
                <i
                  style={{
                    background: col(c.color, DEFAULT_COLORS[i % DEFAULT_COLORS.length]),
                  }}
                />
                {c.label}
              </span>
            ) : null
          )}
        </div>
      )}

      {v.caption && (
        <div className="plot-cap">
          <MathText>{v.caption}</MathText>
        </div>
      )}
    </div>
  );
}
