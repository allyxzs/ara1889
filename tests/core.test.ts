import { test } from "node:test";
import assert from "node:assert/strict";
import { plan, scoreDay, demoAnalysis } from "../src/core.ts";

test("demo forecast scores days and picks the sunny best day", () => {
  const d = demoAnalysis();
  assert.equal(d.days.length, 5);
  assert.equal(d.bestDay, "2026-12-22");
  assert.equal(d.worstDay, "2026-12-21");
  assert.ok(d.avgScore > 0 && d.avgScore < 100);
  assert.ok(d.packing.includes("pack_rain"));
  assert.ok(d.packing.includes("pack_sun"));
  assert.equal(d.chart.length, 5);
});
test("perfect day scores near 100, storm scores low", () => {
  assert.ok(scoreDay({ date: "x", tempMin: 18, tempMax: 28, rainMm: 0, windKph: 8, condition: "sunny" }) >= 95);
  assert.ok(scoreDay({ date: "x", tempMin: 2, tempMax: 8, rainMm: 20, windKph: 60, condition: "storm" }) < 30);
});
test("single day has no 2-day window", () => {
  const d = plan([{ date: "2026-01-01", tempMin: 15, tempMax: 25, rainMm: 0, windKph: 5, condition: "sunny" }]);
  assert.equal(d.bestWindow, null); assert.equal(d.bestDay, "2026-01-01");
});
test("invalid input throws", () => {
  assert.throws(() => plan([]));
  assert.throws(() => plan([{ date: "x", tempMin: NaN, tempMax: 1, rainMm: 0, windKph: 0, condition: "" }]));
});
