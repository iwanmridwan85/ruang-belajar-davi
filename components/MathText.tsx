import * as React from "react";

// Ubah notasi pangkat "x^2", "10^-14", "m/s^2", "x^(n+1)", "e^(-x)"
// menjadi superскрип <sup> saat ditampilkan. Data tetap disimpan pakai ^.
// Menangani: ^(...) bergroup, tanda +/- di depan, huruf/angka/titik.
const POWER = /\^(\([^)]*\)|[+\-]?[0-9A-Za-z]+(?:\.[0-9]+)?)/g;

export default function MathText({ children }: { children?: string }) {
  const text = children ?? "";
  if (!text.includes("^")) return <>{text}</>;

  const out: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  POWER.lastIndex = 0;
  while ((m = POWER.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    let exp = m[1];
    if (exp.startsWith("(") && exp.endsWith(")")) exp = exp.slice(1, -1);
    out.push(<sup key={key++}>{exp}</sup>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
