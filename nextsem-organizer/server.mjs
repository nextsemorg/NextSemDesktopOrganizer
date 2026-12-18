import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NEXTSEM_SORT_RULES, scanAndOrganize } from "./organizer.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || "3099", 10);
const DEFAULT_DIR = path.join(process.env.USERPROFILE || process.cwd(), "Desktop");

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://localhost:${PORT}`);

  if (req.method === "GET" && url.pathname === "/api/rules") {
    return sendJson(res, 200, {
      defaultDir: DEFAULT_DIR,
      rules: NEXTSEM_SORT_RULES.map((r) => ({ id: r.id, folder: r.folder, label: r.label })),
    });
  }

  if (req.method === "POST" && (url.pathname === "/api/scan" || url.pathname === "/api/organize")) {
    try {
      const body = await readBody(req);
      const targetDir = body.targetDir || DEFAULT_DIR;
      const dryRun = url.pathname === "/api/scan";
      const plan = scanAndOrganize(targetDir, { dryRun });
      return sendJson(res, 200, { targetDir, dryRun, count: plan.length, plan });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    const html = fs.readFileSync(path.join(__dirname, "public", "index.html"), "utf8");
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(html);
  }

  res.writeHead(404);
  res.end("Not Found");
});

server.listen(PORT, () => {
  console.log(`NextSem Desktop Organizer running at http://localhost:${PORT}`);
});
