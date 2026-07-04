import fs from "fs";
import path from "path";
import type { Topic, BabGroup, Visual } from "./types";
import { getSubjectMeta } from "./subjects";

const cache = new Map<string, Topic[]>();

// Muat file visualisasi opsional: content/<nama>.visuals.json = { [code]: Visual[] }
function loadVisuals(file: string): Record<string, Visual[]> {
  const visFile = file.replace(/\.json$/, ".visuals.json");
  const p = path.join(process.cwd(), "content", visFile);
  if (!fs.existsSync(p)) return {};
  try {
    return JSON.parse(fs.readFileSync(p, "utf-8")) as Record<string, Visual[]>;
  } catch (e) {
    console.error(`Gagal membaca visuals ${visFile}:`, e);
    return {};
  }
}

export function loadTopics(slug: string): Topic[] {
  const meta = getSubjectMeta(slug);
  if (!meta || !meta.file) return [];
  if (cache.has(slug)) return cache.get(slug)!;
  const filePath = path.join(process.cwd(), "content", meta.file);
  if (!fs.existsSync(filePath)) {
    cache.set(slug, []);
    return [];
  }
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const topics = JSON.parse(raw) as Topic[];
    const visuals = loadVisuals(meta.file);
    for (const t of topics) {
      const v = visuals[t.code];
      if (v && v.length) t.visuals = v;
    }
    cache.set(slug, topics);
    return topics;
  } catch (e) {
    console.error(`Gagal membaca konten ${meta.file}:`, e);
    cache.set(slug, []);
    return [];
  }
}

export function getTopic(slug: string, code: string): Topic | undefined {
  return loadTopics(slug).find(
    (t) => t.code.toLowerCase() === code.toLowerCase()
  );
}

// Kelompokkan topik per bab (untuk daftar accordion), urut sesuai nomor bab.
export function getBabGroups(slug: string): BabGroup[] {
  const topics = loadTopics(slug);
  const map = new Map<number, BabGroup>();
  for (const t of topics) {
    if (!map.has(t.bab)) {
      map.set(t.bab, {
        bab: t.bab,
        babTitle: t.babTitle,
        semester: t.semester,
        topics: [],
      });
    }
    map.get(t.bab)!.topics.push(t);
  }
  return Array.from(map.values()).sort((a, b) => a.bab - b.bab);
}

// Daftar semua code (dipakai generateStaticParams).
export function allCodes(slug: string): string[] {
  return loadTopics(slug).map((t) => t.code);
}

// Topik sebelum/sesudah (untuk navigasi Prev/Next dalam satu mata kuliah).
export function neighbors(slug: string, code: string): {
  prev?: Topic;
  next?: Topic;
} {
  const topics = loadTopics(slug);
  const idx = topics.findIndex(
    (t) => t.code.toLowerCase() === code.toLowerCase()
  );
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? topics[idx - 1] : undefined,
    next: idx < topics.length - 1 ? topics[idx + 1] : undefined,
  };
}

// Rangkai materi jadi teks rujukan untuk Guru AI.
export function materialForTutor(t: Topic): string {
  const parts: string[] = [];
  parts.push(`Judul topik: ${t.title}`);
  parts.push(`Bab: ${t.babTitle}`);
  parts.push("");
  parts.push("Ringkasan materi:");
  parts.push(t.ringkasan);
  if (t.rumus && t.rumus.length) {
    parts.push("");
    parts.push("Rumus kunci:");
    for (const r of t.rumus) parts.push(`- ${r}`);
  }
  if (t.contoh) {
    parts.push("");
    parts.push("Contoh soal yang sudah dibahas:");
    parts.push(t.contoh);
  }
  if (t.latihan && t.latihan.length) {
    parts.push("");
    parts.push("Soal latihan (JANGAN beri jawaban akhir, tuntun saja):");
    t.latihan.forEach((l, i) => parts.push(`${i + 1}. ${l}`));
  }
  return parts.join("\n");
}
