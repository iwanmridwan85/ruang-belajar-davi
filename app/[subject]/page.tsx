import Link from "next/link";
import { notFound } from "next/navigation";
import { SUBJECTS, getSubjectMeta } from "@/lib/subjects";
import { getBabGroups } from "@/lib/content";
import BabList from "@/components/BabList";
import Icon from "@/components/Icon";

export function generateStaticParams() {
  return SUBJECTS.filter((s) => s.available).map((s) => ({ subject: s.slug }));
}

export default function SubjectPage({
  params,
}: {
  params: { subject: string };
}) {
  const meta = getSubjectMeta(params.subject);
  if (!meta) notFound();
  const babGroups = getBabGroups(params.subject);

  return (
    <main className="wrap" style={{ ["--ac" as any]: meta.color }}>
      <div className="topbar">
        <Link href="/" className="back" aria-label="Kembali">
          <Icon name="chevron-left" size={22} />
        </Link>
        <div className="subject-head">
          <div className="badge">
            <Icon name={meta.icon} size={28} strokeWidth={1.7} />
          </div>
          <div>
            <h1>{meta.name}</h1>
            <div className="meta">{meta.desc}</div>
          </div>
        </div>
      </div>

      {babGroups.length ? (
        <BabList slug={params.subject} babGroups={babGroups} />
      ) : (
        <div className="empty">
          Materi untuk {meta.name} sedang disiapkan. Cek lagi sebentar lagi ya 🙂
        </div>
      )}
    </main>
  );
}
