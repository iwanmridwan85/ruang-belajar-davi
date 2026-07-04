import Link from "next/link";
import { notFound } from "next/navigation";
import { SUBJECTS, getSubjectMeta } from "@/lib/subjects";
import { loadTopics, getTopic, neighbors } from "@/lib/content";
import LessonClient from "@/components/LessonClient";
import Visuals from "@/components/Visuals";
import Icon from "@/components/Icon";
import MathText from "@/components/MathText";
import SymbolLegend from "@/components/SymbolLegend";

export function generateStaticParams() {
  const params: { subject: string; code: string }[] = [];
  for (const s of SUBJECTS) {
    if (!s.available) continue;
    for (const t of loadTopics(s.slug)) {
      params.push({ subject: s.slug, code: t.code });
    }
  }
  return params;
}

export default function LessonPage({
  params,
}: {
  params: { subject: string; code: string };
}) {
  const meta = getSubjectMeta(params.subject);
  if (!meta) notFound();
  const topic = getTopic(params.subject, params.code);
  if (!topic) notFound();
  const { prev, next } = neighbors(params.subject, params.code);

  return (
    <main className="wrap lesson-wrap" style={{ ["--ac" as any]: meta.color }}>
      <div className="topbar">
        <Link href={`/${params.subject}`} className="back" aria-label="Kembali">
          <Icon name="chevron-left" size={22} />
        </Link>
        <div className="lesson-head">
          <div className="code">
            {meta.name} · Bab {topic.bab} · {topic.code}
          </div>
        </div>
      </div>

      <div className="lesson-head">
        <h1>{topic.title}</h1>
        <div className="meta">{topic.babTitle}</div>
      </div>

      <div className="materi lesson-grid">
        <div className="lesson-main">
          <div className="block">
            <h4>
              <Icon name="book" size={16} /> Materi
            </h4>
            <div className="materi-body">
              <MathText>{topic.ringkasan}</MathText>
            </div>
          </div>

          <Visuals visuals={topic.visuals} />

          {topic.contoh && (
            <div className="block">
              <h4>
                <Icon name="pencil" size={16} /> Contoh Soal
              </h4>
              <div className="contoh-body">
                <MathText>{topic.contoh}</MathText>
              </div>
            </div>
          )}

          {topic.latihan && topic.latihan.length > 0 && (
            <div className="block">
              <h4>
                <Icon name="target" size={16} /> Latihan (kerjakan bareng Guru AI)
              </h4>
              <ol className="latihan-list">
                {topic.latihan.map((l, i) => (
                  <li key={i}>
                    <MathText>{l}</MathText>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <aside className="lesson-side">
          {topic.rumus && topic.rumus.length > 0 && (
            <div className="block">
              <h4>
                <Icon name="radical" size={16} /> Rumus Kunci
              </h4>
              <ul className="rumus-list">
                {topic.rumus.map((r, i) => (
                  <li key={i}>
                    <MathText>{r}</MathText>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {topic.sumber && topic.sumber.length > 0 && (
            <div className="block">
              <h4>
                <Icon name="link" size={16} /> Sumber Kredibel (pendalaman)
              </h4>
              <ul className="sumber-list">
                {topic.sumber.map((s, i) => (
                  <li key={i}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      ↗ {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <SymbolLegend subject={params.subject} />
        </aside>
      </div>

      <LessonClient
        slug={params.subject}
        code={topic.code}
        subjectName={meta.name}
        topicTitle={topic.title}
        hasLatihan={!!(topic.latihan && topic.latihan.length)}
      />

      <div className="lesson-nav">
        <Link
          href={prev ? `/${params.subject}/${prev.code}` : "#"}
          className={prev ? "" : "disabled"}
        >
          ‹ Sebelumnya
        </Link>
        <Link
          href={next ? `/${params.subject}/${next.code}` : "#"}
          className={next ? "next" : "disabled"}
        >
          Berikutnya ›
        </Link>
      </div>
    </main>
  );
}
