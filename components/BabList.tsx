"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { BabGroup } from "@/lib/types";
import { isDone } from "@/lib/progress";
import Icon from "@/components/Icon";

export default function BabList({
  slug,
  babGroups,
}: {
  slug: string;
  babGroups: BabGroup[];
}) {
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const m: Record<string, boolean> = {};
    for (const g of babGroups)
      for (const t of g.topics) m[t.code] = isDone(slug, t.code);
    setDoneMap(m);
  }, [slug, babGroups]);

  return (
    <div>
      {babGroups.map((g, i) => {
        const doneCount = g.topics.filter((t) => doneMap[t.code]).length;
        return (
          <details className="bab" key={g.bab} open={i === 0}>
            <summary>
              <span className="num">{g.bab}</span>
              <span className="bt">
                <b>{g.babTitle}</b>
                <span>
                  {g.topics.length} topik · {doneCount} selesai
                </span>
              </span>
              <span className="chev">
                <Icon name="chevron-right" size={18} />
              </span>
            </summary>
            <div className="topic-list">
              {g.topics.map((t) => (
                <Link
                  key={t.code}
                  href={`/${slug}/${t.code}`}
                  className="topic"
                >
                  <span className={`dot ${doneMap[t.code] ? "done" : ""}`}>
                    {doneMap[t.code] ? <Icon name="check" size={13} strokeWidth={2.4} /> : ""}
                  </span>
                  <span className="tt">
                    <b>{t.title}</b>
                    <span>{t.babTitle}</span>
                  </span>
                  <span className="code">{t.code}</span>
                </Link>
              ))}
            </div>
          </details>
        );
      })}
    </div>
  );
}
