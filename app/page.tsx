import Link from "next/link";
import { SUBJECTS } from "@/lib/subjects";
import { allCodes } from "@/lib/content";
import { STUDENT_NAME } from "@/lib/config";
import ProgressBar from "@/components/ProgressBar";
import Icon from "@/components/Icon";

export default function Home() {
  const sem1 = SUBJECTS.filter((s) => s.semester === 1);
  const sem2 = SUBJECTS.filter((s) => s.semester === 2);

  return (
    <main className="wrap wide">
      <section className="hero">
        <div className="kicker">Halo, {STUDENT_NAME} 👋</div>
        <h1>Selamat Datang di E-Learning Digital</h1>
      </section>

      <SubjectSection title="Semester 1 — mulai dari sini" list={sem1} />
      <SubjectSection title="Semester 2 — lanjutan" list={sem2} />

      <p className="foot">
        Sumber materi merujuk buku terbuka kredibel: OpenStax, MIT
        OpenCourseWare, HyperPhysics, Khan Academy.
      </p>
    </main>
  );
}

function SubjectSection({
  title,
  list,
}: {
  title: string;
  list: typeof SUBJECTS;
}) {
  return (
    <>
      <div className="section-title">{title}</div>
      <div className="grid">
        {list.map((s) => {
          const codes = s.available ? allCodes(s.slug) : [];
          const inner = (
            <>
              {!s.available && <span className="soon">Segera</span>}
              <div className="emoji">
                <Icon name={s.icon} size={30} strokeWidth={1.7} />
              </div>
              <h3>{s.name}</h3>
              <div className="meta">{s.desc}</div>
              {s.available ? (
                codes.length ? (
                  <ProgressBar slug={s.slug} codes={codes} color={s.color} />
                ) : (
                  <div className="count" style={{ color: s.color }}>
                    Menyiapkan materi…
                  </div>
                )
              ) : null}
            </>
          );
          return s.available ? (
            <Link
              key={s.slug}
              href={`/${s.slug}`}
              className="card"
              style={{ ["--ac" as any]: s.color }}
            >
              {inner}
            </Link>
          ) : (
            <div
              key={s.slug}
              className="card locked"
              style={{ ["--ac" as any]: s.color }}
            >
              {inner}
            </div>
          );
        })}
      </div>
    </>
  );
}
