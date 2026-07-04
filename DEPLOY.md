# Deploy ke Vercel (GitHub → Vercel)

Aplikasi ini Next.js 14 — siap deploy ke Vercel. Setelah online, cukup buka URL-nya;
tidak perlu menyalakan server lokal.

## Ringkas
1. Push folder ini ke sebuah repo GitHub.
2. Di https://vercel.com → **Add New… → Project** → Import repo tsb.
3. Framework auto-terdeteksi **Next.js** → biarkan default → **Deploy**.
4. Buka **Settings → Environment Variables**, isi 3 variabel (lihat bawah), lalu **Redeploy**.

## 1. Push ke GitHub
Git repo sudah disiapkan (sudah ada commit awal). Tinggal buat repo kosong di GitHub, lalu:

```bash
cd /Users/user/Project/ruang-belajar-davi
git remote add origin https://github.com/<username>/ruang-belajar-davi.git
git branch -M main
git push -u origin main
```

> `.env.local` (berisi API key) TIDAK ikut ter-push — sudah di-.gitignore. Aman.

## 2. Environment Variables di Vercel
Settings → Environment Variables (scope: **Production**, boleh juga Preview):

| Nama | Nilai | Fungsi |
|---|---|---|
| `ANTHROPIC_API_KEY` | `sk-ant-...` (kunci BARU) | Mengaktifkan Guru AI. Tanpa ini → Mode Demo. |
| `NEXT_PUBLIC_STUDENT_NAME` | `Davi` | Nama yang disapa. |
| `SITE_PASSWORD` | (sandi pilihan Anda) | Gerbang sandi. Saat buka app, browser minta login — isi apa saja di kolom username, dan sandi ini di kolom password. |
| `ANTHROPIC_MODEL` | `claude-sonnet-5` (opsional) | Ganti `claude-haiku-4-5` untuk lebih hemat. |

Setelah menambah/mengubah env var, klik **Redeploy** agar berlaku.

## 3. Penting soal keamanan & biaya
- **Ganti/rotasi API key** dulu di https://console.anthropic.com (kunci lama pernah terkirim di chat).
- `SITE_PASSWORD` mencegah orang asing memakai Guru AI dan menghabiskan kredit API Anda.
- Pantau pemakaian di dashboard Anthropic; set **spend limit** bila perlu.

## Update berikutnya
Setiap `git push` ke `main` akan otomatis re-deploy di Vercel.
