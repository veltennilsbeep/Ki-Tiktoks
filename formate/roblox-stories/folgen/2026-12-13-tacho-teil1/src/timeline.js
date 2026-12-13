// Zugriff auf plan/timeline.json (Satz- und Wortzeiten der echten Stimme)
export let TL = null;
export async function loadTimeline() {
  const r = await fetch('/plan/timeline.json?' + Date.now()); TL = await r.json();
  return TL;
}
const norm = s => s.toLowerCase().replace(/[^a-zäöüß-]/g, '');
/** Satzanfang / -ende */
export const S = i => TL.sentences[i].start;
export const E = i => TL.sentences[i].end;
/** Start des ersten Worts in Satz i, das `w` enthält (n-tes Vorkommen) */
export function W(i, w, n = 0) {
  const ws = TL.sentences[i].words; let c = 0;
  for (const x of ws) if (norm(x.w).includes(norm(w))) { if (c === n) return x.start; c++; }
  throw new Error(`Wort "${w}" nicht in Satz ${i}`);
}
export function WE(i, w, n = 0) {
  const ws = TL.sentences[i].words; let c = 0;
  for (const x of ws) if (norm(x.w).includes(norm(w))) { if (c === n) return x.end; c++; }
  throw new Error(`Wort "${w}" nicht in Satz ${i}`);
}
export const DUR = () => TL.duration;
