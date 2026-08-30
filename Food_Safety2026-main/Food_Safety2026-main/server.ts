import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Health API
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "Farm2Fresh API", timestamp: new Date().toISOString() });
  });

  // AI Food Spoilage Risk & Safety Score API
  app.post("/api/ai-risk-predict", async (req, res) => {
    try {
      const {
        produceName,
        variety,
        currentTemp,
        currentHumidity,
        targetMinTemp,
        targetMaxTemp,
        storageDurationHours,
        powerStatus,
        solarBatteryPct,
        doorOpenIncidents,
        transitDurationHours
      } = req.body;

      const ai = getAIClient();

      if (ai) {
        const prompt = `You are the Farm2Fresh Cold-Chain & Agritech AI Expert. Analyze this produce batch condition and return JSON only.
Batch Info:
- Produce: ${produceName} (${variety || "Standard"})
- Current Temp: ${currentTemp}°C (Safe range: ${targetMinTemp}°C to ${targetMaxTemp}°C)
- Current Humidity: ${currentHumidity}%
- Storage Duration: ${storageDurationHours} hours
- Transit Duration: ${transitDurationHours || 0} hours
- Power Status: ${powerStatus} (Solar Battery: ${solarBatteryPct}%)
- Door Open Alerts: ${doorOpenIncidents || 0}

Evaluate:
1. "safetyScore": integer 0-100 (100 = optimal pristine quality, 0 = condemned).
2. "spoilageRiskScore": integer 0-100% risk within the next 24-48 hours.
3. "status": "SAFE" | "WARNING" | "CRITICAL".
4. "estimatedRemainingShelfLifeDays": number (e.g. 4.5).
5. "primaryRiskFactor": short string explaining biggest vulnerability.
6. "actionRecommendations": array of 2-3 immediate actionable bullet points (e.g., "Check cooling compressor", "Expedite dispatch to local retailer", "Switch to secondary solar battery unit").
7. "summaryText": brief 1-2 sentence assessment.

Format response as strictly raw valid JSON.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.7-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
          }
        });

        const jsonText = response.text?.trim();
        if (jsonText) {
          const parsed = JSON.parse(jsonText);
          return res.json({ success: true, aiPowered: true, data: parsed });
        }
      }

      // Smart heuristic fallback
      let deviation = 0;
      if (currentTemp > targetMaxTemp) deviation = currentTemp - targetMaxTemp;
      else if (currentTemp < targetMinTemp) deviation = targetMinTemp - currentTemp;

      let risk = Math.min(95, Math.max(4, Math.round(deviation * 14 + (doorOpenIncidents || 0) * 8 + (storageDurationHours > 72 ? 15 : 0))));
      if (solarBatteryPct < 20 && powerStatus !== "GRID_STABLE") risk = Math.min(95, risk + 25);

      const safetyScore = Math.max(10, 100 - risk);
      const status = safetyScore >= 80 ? "SAFE" : safetyScore >= 50 ? "WARNING" : "CRITICAL";

      return res.json({
        success: true,
        aiPowered: false,
        data: {
          safetyScore,
          spoilageRiskScore: risk,
          status,
          estimatedRemainingShelfLifeDays: status === "SAFE" ? 8 : status === "WARNING" ? 3 : 1,
          primaryRiskFactor: deviation > 0 ? `Temperature deviation of +${deviation.toFixed(1)}°C above optimal range` : "Normal microbial respiration progression",
          actionRecommendations: [
            status === "SAFE" ? "Maintain current solar-chilling setpoints" : "Inspect cooling coil air-flow and seal insulation",
            "Keep batch priority tagged in inventory dispatch ledger"
          ],
          summaryText: `Produce is currently evaluated at ${status} status with a ${safetyScore}/100 food safety index.`
        }
      });
    } catch (err: any) {
      console.error("AI Spoilage error:", err);
      res.status(500).json({ success: false, error: err.message || "Failed to analyze batch" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Farm2Fresh Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
