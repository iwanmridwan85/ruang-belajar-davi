import type { SubjectMeta } from "./types";

// Registry mata kuliah tahun pertama Teknik Pertambangan.
// Semester 1 aktif (konten siap). Semester 2 menyusul ("Segera hadir").
export const SUBJECTS: SubjectMeta[] = [
  // ===== Semester 1 =====
  {
    slug: "kalkulus",
    name: "Kalkulus",
    emoji: "∫",
    icon: "integral",
    color: "#7c3aed",
    desc: "3 SKS · Semester 1",
    semester: 1,
    available: true,
    file: "kalkulus.json",
  },
  {
    slug: "fisika-1",
    name: "Fisika 1",
    emoji: "🪐",
    icon: "atom",
    color: "#0891b2",
    desc: "3 SKS · Semester 1",
    semester: 1,
    available: true,
    file: "fisika-1.json",
  },
  {
    slug: "kimia-1",
    name: "Kimia 1",
    emoji: "⚗️",
    icon: "flask",
    color: "#059669",
    desc: "3 SKS · Semester 1",
    semester: 1,
    available: true,
    file: "kimia-1.json",
  },
  // ===== Semester 2 (segera hadir) =====
  {
    slug: "matematika-terapan",
    name: "Matematika Terapan",
    emoji: "📐",
    icon: "matrix",
    color: "#d97706",
    desc: "3 SKS · Semester 2",
    semester: 2,
    available: true,
    file: "matematika-terapan.json",
  },
  {
    slug: "fisika-2",
    name: "Fisika 2",
    emoji: "🧲",
    icon: "magnet",
    color: "#db2777",
    desc: "3 SKS · Semester 2",
    semester: 2,
    available: true,
    file: "fisika-2.json",
  },
  {
    slug: "kimia-2",
    name: "Kimia 2",
    emoji: "🧪",
    icon: "molecule",
    color: "#e11d48",
    desc: "3 SKS · Semester 2",
    semester: 2,
    available: true,
    file: "kimia-2.json",
  },
];

export function getSubjectMeta(slug: string): SubjectMeta | undefined {
  return SUBJECTS.find((s) => s.slug === slug);
}
