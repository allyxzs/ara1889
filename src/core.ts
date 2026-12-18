// core.ts — Weather Trip Planner domain core (pure, testable).
export interface ForecastDay {
  date: string; tempMin: number; tempMax: number;
  rainMm: number; windKph: number; condition: string;
}
export interface ScoredDay extends ForecastDay { score: number; label: string }
export interface Analysis {
  days: ScoredDay[]; avgScore: number; bestDay: string | null;
  worstDay: string | null; bestWindow: string | null;
  packing: string[]; notes: { code: string; value: string }[];
  chart: { label: string; value: number }[];
}
export function scoreDay(d: ForecastDay): number {
  const mid = (d.tempMin + d.tempMax) / 2;
  let s = 100;
  s -= Math.max(0, Math.abs(mid - 23) - 4) * 3;      // thermal comfort around 23°C
  s -= Math.min(45, d.rainMm * 4);                    // rain hurts fast
  s -= Math.max(0, d.windKph - 25) * 0.8;             // strong wind
  if (d.tempMin < 5) s -= 8;
  if (d.tempMax > 34) s -= 8;
  return Math.max(0, Math.min(100, Math.round(s)));
}
export function plan(days: ForecastDay[]): Analysis {
  if (!Array.isArray(days) || days.length === 0) throw new Error("days must be a non-empty list");
  for (const d of days) {
    if (!d || typeof d.date !== "string" || [d.tempMin, d.tempMax, d.rainMm, d.windKph]
        .some(v => typeof v !== "number" || Number.isNaN(v))) throw new Error("invalid forecast day");
  }
  const scored: ScoredDay[] = days.map(d => {
    const score = scoreDay(d);
    return { ...d, score, label: score >= 80 ? "great" : score >= 60 ? "good" : score >= 40 ? "mixed" : "rough" };
  });
  const avgScore = Math.round(scored.reduce((s, d) => s + d.score, 0) / scored.length);
  const best = scored.reduce((m, d) => (d.score > m.score ? d : m));
  const worst = scored.reduce((m, d) => (d.score < m.score ? d : m));
  let bestWindow: string | null = null, bestPair = -1;
  for (let i = 0; i + 1 < scored.length; i++) {
    const sum = scored[i].score + scored[i + 1].score;
    if (sum > bestPair) { bestPair = sum; bestWindow = `${scored[i].date.slice(5)}→${scored[i + 1].date.slice(5)}`; }
  }
  const packing = new Set<string>();
  if (days.some(d => d.rainMm >= 5)) { packing.add("pack_rain"); packing.add("pack_shoes"); }
  if (days.some(d => d.rainMm >= 1 && d.rainMm < 5)) packing.add("pack_umbrella");
  if (days.some(d => d.tempMin < 12)) packing.add("pack_layers");
  if (days.some(d => d.tempMax >= 26)) { packing.add("pack_sun"); packing.add("pack_light"); }
  if (days.some(d => d.windKph >= 30)) packing.add("pack_wind");
  const notes = [{ code: "note_best", value: best.date }];
  if (worst.score < 50) notes.push({ code: "note_risky", value: worst.date });
  return {
    days: scored, avgScore, bestDay: best.date, worstDay: worst.date, bestWindow,
    packing: [...packing], notes,
    chart: scored.map(d => ({ label: d.date, value: d.score })),
  };
}
export const DEMO_DAYS: ForecastDay[] = [
  { date: "2026-12-20", tempMin: 13, tempMax: 24, rainMm: 0, windKph: 14, condition: "sunny" },
  { date: "2026-12-21", tempMin: 12, tempMax: 21, rainMm: 9, windKph: 30, condition: "rain" },
  { date: "2026-12-22", tempMin: 15, tempMax: 28, rainMm: 0, windKph: 10, condition: "sunny" },
  { date: "2026-12-23", tempMin: 13, tempMax: 24, rainMm: 2, windKph: 16, condition: "cloudy" },
  { date: "2026-12-24", tempMin: 11, tempMax: 20, rainMm: 5, windKph: 26, condition: "showers" },
];
export function demoAnalysis(): Analysis { return plan(DEMO_DAYS); }
export function demoSummary(lang: string): string {
  const d = demoAnalysis();
  const head = { en: "Weather Trip Planner", pt: "Planejador de Viagem pelo Clima",
    es: "Planificador de Viaje por el Clima" }[lang] ?? "Weather Trip Planner";
  const best = d.days.find(x => x.date === d.bestDay);
  return `ARA 1889 ${head} — demo (2026-12-18)\n` +
    `days=${d.days.length} avgScore=${d.avgScore} bestDay=${d.bestDay} (${best?.score}) packing=${d.packing.length} items`;
}

export function analyzeInput(input: { days: ForecastDay[] }): Analysis {
  return plan(input?.days);
}
