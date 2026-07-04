# Ruang Belajar Davi

Aplikasi persiapan kuliah **Teknik Pertambangan** untuk Davi. Belajar mandiri
materi dasar tahun pertama dengan **Guru AI** yang *menuntun* (mode Socratic) —
bukan memberi jawaban instan.

## Isi materi

**Semester 1 (siap):**
- **Kalkulus** (3 SKS) — fungsi, limit, turunan, integral & aplikasinya
- **Fisika 1** (3 SKS) — mekanika: kinematika, dinamika, energi, momentum, fluida
- **Kimia 1** (3 SKS) — atom, ikatan, stoikiometri, gas, termokimia, larutan

**Semester 2 (segera hadir):** Matematika Terapan, Fisika 2, Kimia 2.

Tiap topik: ringkasan konsep, rumus kunci, contoh soal langkah-demi-langkah,
latihan (tanpa kunci — dituntun Guru AI), dan tautan **sumber kredibel**
(OpenStax, MIT OpenCourseWare, HyperPhysics, Khan Academy).

## Menjalankan

```bash
npm install
cp .env.local.example .env.local   # lalu isi ANTHROPIC_API_KEY
npm run dev                        # buka http://localhost:3310
```

Tanpa API key, Guru AI tetap tampil dalam **Mode Demo**. Untuk mengaktifkan
tutor AI penuh, isi `ANTHROPIC_API_KEY` (dari https://console.anthropic.com) di
`.env.local`.

## Menambah materi

Konten ada di `content/*.json` (skema lihat `lib/types.ts`). Tambah topik baru
cukup dengan menambah objek di file JSON mata kuliah terkait. Untuk mengaktifkan
Semester 2, buat file JSON-nya lalu set `available: true` di `lib/subjects.ts`.

## Stack

Next.js 14 (App Router) · TypeScript · CSS variables (tanpa framework) ·
Anthropic Claude API (streaming). Port **3310**.
