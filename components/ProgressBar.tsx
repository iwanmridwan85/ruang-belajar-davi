"use client";

import { useEffect, useState } from "react";
import { countDone } from "@/lib/progress";

export default function ProgressBar({
  slug,
  codes,
  color,
}: {
  slug: string;
  codes: string[];
  color: string;
}) {
  const [done, setDone] = useState(0);
  useEffect(() => {
    setDone(countDone(slug, codes));
  }, [slug, codes]);

  const total = codes.length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <>
      <div className="count" style={{ color }}>
        {done}/{total} topik selesai
      </div>
      <div className="prog">
        <i style={{ width: `${pct}%`, background: color }} />
      </div>
    </>
  );
}
