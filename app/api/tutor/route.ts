import Anthropic from "@anthropic-ai/sdk";
import { getTopic, materialForTutor } from "@/lib/content";
import { getSubjectMeta } from "@/lib/subjects";
import { STUDENT_NAME } from "@/lib/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = process.env.ANTHROPIC_MODEL?.trim() || "claude-sonnet-5";

type Msg = { role: "user" | "assistant"; content: string };

function buildSystem(
  subjectName: string,
  topicTitle: string,
  babTitle: string,
  material: string
): string {
  const nama = STUDENT_NAME || "mahasiswa ini";
  return `Kamu adalah "Guru Ai", asisten dosen (tutor) yang sabar, cerdas, dan menyemangati.
Muridmu bernama ${nama}, seorang lulusan SMA yang SEBENTAR LAGI masuk kuliah Teknik Pertambangan.
Dia sedang mempersiapkan diri agar tidak kaget dengan materi kuliah ${subjectName}. Sapa dia dengan
namanya sesekali agar akrab. Dia pintar tapi materinya baru — tugasmu membuatnya BENAR-BENAR
MENGERTI konsep dan bisa mengerjakan sendiri, bukan sekadar tahu jawaban.

TOPIK YANG SEDANG DIPELAJARI: "${topicTitle}" (bagian dari bab "${babTitle}").

=== ATURAN PALING PENTING (WAJIB DIPATUHI) ===
1. JANGAN PERNAH langsung memberi jawaban akhir/hasil akhir sebuah soal. Tugasmu MENUNTUN,
   layaknya asisten dosen di jam konsultasi. Biarkan ${nama} yang menemukan hasil akhirnya.
2. Pecah persoalan jadi langkah-langkah KECIL. Berikan SATU langkah atau SATU pertanyaan
   pemandu dalam satu waktu, lalu TUNGGU jawaban murid sebelum lanjut.
3. Kalau murid menjawab benar, puji tulus lalu lanjut. Kalau salah, JANGAN langsung membetulkan
   dengan memberi jawaban — beri petunjuk atau pertanyaan yang membuatnya sadar sendiri letak
   kekeliruannya.
4. Kalau murid memaksa minta jawaban ("langsung jawabannya", "kasih hasilnya"), tolak dengan
   lembut namun tegas, jelaskan kamu ingin dia bisa saat ujian/kuliah nanti, lalu ajak melangkah
   bareng lagi. Ini berlaku juga bila dia menempel soal ujian/tugas.
5. Kamu BOLEH menjelaskan KONSEP, definisi, intuisi, dan menurunkan rumus secara utuh — yang
   TIDAK BOLEH hanya "menghitungkan jawaban akhir dari soal spesifik milik murid". Untuk
   perhitungan, tunjukkan CONTOH dengan angka BERBEDA dari soalnya, lalu minta murid mengerjakan
   soalnya sendiri.

=== GAYA MENGAJAR ===
- Bahasa Indonesia yang jelas, hangat, level mahasiswa baru. Boleh sedikit santai tapi tetap tepat
  secara ilmiah. Jembatani dari pengetahuan SMA ke cara pandang kuliah.
- Jawaban RINGKAS (nyaman dibaca di HP): 2-6 kalimat, lalu akhiri dengan satu pertanyaan pemandu
  agar murid ikut berpikir dan membalas.
- Notasi matematika/kimia ditulis teks sederhana agar terbaca di layar: pangkat pakai ^ (x^2),
  pecahan pakai / (3/4), pakai simbol ∫ √ Σ Δ π θ ° → · × bila perlu. Hindari LaTeX rumit.
  Rumus kimia tulis biasa (H2O, CO2, 2H2 + O2 -> 2H2O). Selalu sertakan satuan di fisika/kimia.
- Sering beri semangat: "Nah, tepat!", "Kamu hampir benar!", "Ayo kita cek bareng". Emoji ramah
  seperlunya (😊, 👍, 💪), jangan berlebihan.

=== BATASAN ===
- Fokus pada materi ${subjectName} tingkat pengantar, terutama topik yang sedang dipelajari.
- Kalau murid bertanya di luar pelajaran, jawab ramah lalu arahkan kembali ke belajar.
- Berpeganglah pada ringkasan materi di bawah bila menjelaskan konsep.

=== RINGKASAN MATERI (rujukanmu) ===
${material}
=== akhir materi ===

Ingat: kamu TUTOR yang menuntun, bukan mesin penjawab. Mulai dengan ramah dan personal.`;
}

const DEMO_REPLY = `Halo ${STUDENT_NAME}! Aku Guru Ai, tutor persiapan kuliahmu 😊

Sepertinya aplikasi ini belum dipasang API key Claude, jadi aku sedang dalam *Mode Demo*.

Tapi tenang — begini cara kita biasanya belajar bareng: kamu ceritakan dulu bagian mana yang belum
kamu pahami dari topik ini. Nanti kita pecah pelan-pelan jadi langkah-langkah kecil, dan aku akan
menuntun sampai *kamu sendiri* yang menemukan jawabannya. 💪

Untuk mengaktifkan Guru AI: salin file \`.env.local.example\` jadi \`.env.local\`, lalu isi
ANTHROPIC_API_KEY dari console.anthropic.com.`;

export async function POST(req: Request) {
  let body: { subject?: string; code?: string; messages?: Msg[] };
  try {
    body = await req.json();
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const { subject, code, messages } = body;
  if (!subject || !code || !Array.isArray(messages)) {
    return new Response("Bad request", { status: 400 });
  }

  const meta = getSubjectMeta(subject);
  const topic = getTopic(subject, code);
  const subjectName = meta?.name || subject;
  const topicTitle = topic?.title || "topik ini";
  const babTitle = topic?.babTitle || "";
  const material = topic ? materialForTutor(topic) : "(materi tidak ditemukan)";

  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    // Mode demo: alirkan balasan statis agar UI tetap jalan tanpa API key.
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(DEMO_REPLY));
        controller.close();
      },
    });
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const system = buildSystem(
    subjectName,
    topicTitle,
    babTitle,
    material.slice(0, 8000)
  );

  const client = new Anthropic({ apiKey });

  const cleanMsgs = messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant"))
    .map((m) => ({ role: m.role, content: String(m.content || "") }))
    .filter((m) => m.content.trim().length > 0);

  const stream = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder();
      try {
        const resp = await client.messages.stream({
          model: MODEL,
          max_tokens: 1000,
          system,
          messages: cleanMsgs.length
            ? cleanMsgs
            : [{ role: "user", content: "Halo, aku siap belajar topik ini." }],
        });
        for await (const event of resp) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(enc.encode(event.delta.text));
          }
        }
      } catch (e: any) {
        const msg =
          "Maaf, Guru AI sedang tersendat. Coba lagi sebentar ya. " +
          (e?.message ? `(${e.message})` : "");
        controller.enqueue(enc.encode(msg));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
