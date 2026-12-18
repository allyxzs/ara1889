// servidor.ts — local-only HTTP server on 127.0.0.1:18890, zero dependencies.
import { createServer, type Server } from "node:http";
import { analyzeInput, demoAnalysis } from "./core.ts";
import { paginaHtml } from "./pagina.ts";

export function createApp(): Server {
  return createServer((req, res) => {
    const url = req.url ?? "/";
    const json = (code: number, body: unknown) => {
      res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(body));
    };
    if (req.method === "GET" && url === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(paginaHtml());
    } else if (req.method === "GET" && url === "/api/health") {
      json(200, { ok: true, agente: "ara1889", porta: 18890 });
    } else if (req.method === "GET" && url === "/api/demo") {
      json(200, demoAnalysis());
    } else if (req.method === "POST" && url === "/api/plan") {
      let body = "";
      req.on("data", c => { body += c; if (body.length > 1_000_000) req.destroy(); });
      req.on("end", () => {
        try { json(200, analyzeInput(JSON.parse(body || "{}"))); }
        catch (e) { json(400, { error: String((e as Error).message ?? e) }); }
      });
    } else {
      json(404, { error: "not found" });
    }
  });
}
export function serve(): void {
  createApp().listen(18890, "127.0.0.1", () =>
    console.log("ARA 1889 Weather Trip Planner at http://127.0.0.1:18890 (local only)"));
}
