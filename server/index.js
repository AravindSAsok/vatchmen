import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { searchLinkedInJobs } from "./sources/linkedin.js";

const app = express();
const port = Number(process.env.PORT) || 3001;
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const frontendBuild = path.resolve(currentDirectory, "../dist");

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "Job Watcher" });
});

app.get("/api/jobs/search", async (req, res) => {
  const keywords = String(req.query.keywords || "").trim();
  const location = String(req.query.location || "").trim();
  const postedWithin = String(req.query.postedWithin || "7d");
  const allowedRanges = new Set(["24h", "3d", "7d", "30d"]);

  if (!keywords || !location) {
    return res.status(400).json({ error: "Enter both a job role and a location." });
  }
  if (keywords.length > 120 || location.length > 120) {
    return res.status(400).json({ error: "Search terms must be 120 characters or fewer." });
  }
  if (!allowedRanges.has(postedWithin)) {
    return res.status(400).json({ error: "Choose a supported posting timeframe." });
  }

  try {
    const result = await searchLinkedInJobs({ keywords, location, postedWithin, limit: 25 });
    return res.json(result);
  } catch (error) {
    console.error("LinkedIn search failed:", error.message);
    const blocked = [401, 403, 429].includes(error.status);
    return res.status(502).json({
      error: blocked
        ? "LinkedIn temporarily restricted this search. Please try again later."
        : "Could not retrieve LinkedIn jobs right now. Please try again later.",
      source: "LinkedIn"
    });
  }
});

if (existsSync(frontendBuild)) {
  app.use(express.static(frontendBuild));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(frontendBuild, "index.html"));
  });
}

app.listen(port, () => {
  console.log(`Job Watcher API running at http://localhost:${port}`);
});
