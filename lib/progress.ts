"use client";

// Pelacakan "topik selesai" sederhana via localStorage (per browser/HP).
const KEY = "rbd-progress-v1";

type Store = Record<string, true>; // key: `${slug}:${code}`

function read(): Store {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") as Store;
  } catch {
    return {};
  }
}

function write(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* abaikan */
  }
}

export function isDone(slug: string, code: string): boolean {
  return !!read()[`${slug}:${code}`];
}

export function setDone(slug: string, code: string, done: boolean) {
  const s = read();
  const k = `${slug}:${code}`;
  if (done) s[k] = true;
  else delete s[k];
  write(s);
}

export function countDone(slug: string, codes: string[]): number {
  const s = read();
  return codes.filter((c) => s[`${slug}:${c}`]).length;
}
