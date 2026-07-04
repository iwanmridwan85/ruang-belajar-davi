"use client";

import { useEffect, useRef, useState } from "react";
import { isDone, setDone } from "@/lib/progress";
import Icon from "@/components/Icon";
import MathText from "@/components/MathText";

type Msg = { role: "user" | "assistant"; content: string };

const CHIPS = [
  "Aku belum paham konsep dasarnya",
  "Tolong tuntun aku pahami contoh soalnya",
  "Bantu aku mengerjakan latihan nomor 1",
];

export default function LessonClient({
  slug,
  code,
  subjectName,
  topicTitle,
  hasLatihan,
}: {
  slug: string;
  code: string;
  subjectName: string;
  topicTitle: string;
  hasLatihan: boolean;
}) {
  const [done, setDoneState] = useState(false);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => setDoneState(isDone(slug, code)), [slug, code]);

  useEffect(() => {
    if (chatRef.current)
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, busy]);

  function toggleDone() {
    const nv = !done;
    setDone(slug, code, nv);
    setDoneState(nv);
  }

  function openSheet() {
    setOpen(true);
    if (messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content: `Halo! Aku Guru Ai, tutormu 😊 Kita bahas "${topicTitle}" ya. Bagian mana yang mau kita mulai? Kamu bisa pilih salah satu di bawah, atau tulis pertanyaanmu sendiri.`,
        },
      ]);
    }
  }

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setInput("");
    const next: Msg[] = [...messages, { role: "user", content: q }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setBusy(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: slug, code, messages: next }),
      });
      if (!res.ok || !res.body) {
        setMessages((m) => {
          const c = [...m];
          c[c.length - 1] = {
            role: "assistant",
            content: "Maaf, ada gangguan. Coba lagi sebentar ya.",
          };
          return c;
        });
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done: rdone, value } = await reader.read();
        if (rdone) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => {
          const c = [...m];
          c[c.length - 1] = { role: "assistant", content: acc };
          return c;
        });
      }
    } catch {
      setMessages((m) => {
        const c = [...m];
        c[c.length - 1] = {
          role: "assistant",
          content: "Maaf, koneksinya terputus. Coba lagi ya.",
        };
        return c;
      });
    } finally {
      setBusy(false);
    }
  }

  const chips = hasLatihan ? CHIPS : CHIPS.slice(0, 2);

  return (
    <>
      <button
        className={`mark-btn ${done ? "done" : ""}`}
        onClick={toggleDone}
      >
        {done ? "✓ Topik ini sudah selesai" : "Tandai topik ini selesai"}
      </button>

      <button className="fab" onClick={openSheet}>
        <Icon name="sparkles" size={18} /> Tanya Guru
      </button>

      {open && (
        <div className="sheet-backdrop" onClick={() => setOpen(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <div className="av">
                <Icon name="bot" size={22} />
              </div>
              <div>
                <b>Guru Ai</b>
              </div>
              <button className="x" onClick={() => setOpen(false)}>
                ✕
              </button>
            </div>

            <div className="chat" ref={chatRef}>
              {messages.map((m, i) => (
                <div key={i} className={`msg ${m.role === "user" ? "u" : "a"}`}>
                  {m.content ? (
                    <MathText>{m.content}</MathText>
                  ) : busy && i === messages.length - 1 ? (
                    "…"
                  ) : (
                    ""
                  )}
                </div>
              ))}
              {busy &&
                messages[messages.length - 1]?.content === "" && (
                  <div className="typing">Guru Ai sedang mengetik…</div>
                )}
            </div>

            {messages.length <= 1 && (
              <div className="chips">
                {chips.map((c) => (
                  <button key={c} className="chip" onClick={() => send(c)}>
                    {c}
                  </button>
                ))}
              </div>
            )}

            <div className="composer">
              <textarea
                value={input}
                placeholder="Tulis pertanyaanmu…"
                rows={1}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
              />
              <button
                onClick={() => send(input)}
                disabled={busy || !input.trim()}
              >
                ↑
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
