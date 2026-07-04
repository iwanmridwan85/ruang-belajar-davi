export type Sumber = {
  label: string; // mis. "OpenStax Calculus Vol 1 §3.2"
  url: string;
};

// ===== Visualisasi =====
// Kurva/plot fungsi: fn adalah ekspresi JavaScript dalam variabel x, mis. "x*x - 4*x" atau "Math.sin(x)".
export type PlotCurve = {
  fn: string;
  label?: string;
  color?: string; // "cy" | "vi" | "gr" | "am" | "pk" | "no" atau hex
  dashed?: boolean;
};

export type Visual =
  | {
      kind: "plot";
      caption?: string;
      xRange: [number, number];
      yRange?: [number, number]; // opsional; kalau kosong dihitung otomatis
      curves: PlotCurve[];
      area?: { fn: string; from: number; to: number; color?: string }; // arsir integral
      tangent?: { fn: string; at: number; color?: string }; // garis singgung di x=at
      points?: { x: number; y: number; label?: string; color?: string }[];
      xLabel?: string;
      yLabel?: string;
    }
  | {
      kind: "svg";
      caption?: string;
      // SVG mentah (harus punya viewBox; warna ramah tema gelap). Digambar apa adanya.
      svg: string;
    };

export type Topic = {
  id: string; // "kalkulus-2.1"
  subject: string; // "Kalkulus"
  semester: number; // 1 atau 2
  bab: number; // nomor bab
  babTitle: string; // "Limit dan Kekontinuan"
  code: string; // "2.1" (unik per subject)
  title: string; // "Konsep Limit"
  ringkasan: string; // penjelasan konsep (boleh beberapa paragraf, dipisah \n\n)
  rumus?: string[]; // rumus kunci, notasi teks sederhana (^ pangkat, / pecahan, ∫ √ Σ Δ ×)
  contoh?: string; // contoh soal + penyelesaian langkah demi langkah
  latihan?: string[]; // soal latihan (tanpa kunci jawaban — biar dituntun Guru AI)
  sumber?: Sumber[]; // rujukan kredibel untuk pendalaman
  visuals?: Visual[]; // visualisasi (grafik/diagram); digabung dari file *.visuals.json
};

export type BabGroup = {
  bab: number;
  babTitle: string;
  semester: number;
  topics: Topic[];
};

export type SubjectMeta = {
  slug: string; // "kalkulus"
  name: string; // "Kalkulus"
  emoji: string;
  icon: string; // nama ikon (components/Icon.tsx)
  color: string; // warna aksen, mis. "#8b5cf6"
  desc: string; // "3 SKS · Semester 1"
  semester: number;
  available: boolean; // false = "Segera hadir"
  file?: string; // "kalkulus.json"
};
