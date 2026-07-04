import { NextRequest, NextResponse } from "next/server";

// Gerbang kata sandi sederhana (HTTP Basic Auth).
// Aktif hanya bila env SITE_PASSWORD diisi (mis. di Vercel).
// Kalau kosong (mis. saat dev lokal), aplikasi terbuka tanpa sandi.
export const config = {
  // Proteksi semua rute KECUALI aset statis Next.js & ikon.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.json|icon).*)"],
};

export function middleware(req: NextRequest) {
  const pass = process.env.SITE_PASSWORD;
  if (!pass) return NextResponse.next();

  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Basic ")) {
    try {
      const decoded = atob(auth.slice(6)); // "user:password"
      const password = decoded.slice(decoded.indexOf(":") + 1);
      if (password === pass) return NextResponse.next();
    } catch {
      /* format tidak valid → minta ulang */
    }
  }

  return new NextResponse("Perlu kata sandi untuk masuk.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Ruang Belajar Davi", charset="UTF-8"',
    },
  });
}
