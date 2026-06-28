import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function generateContentWithRetry(ai: any, params: any, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await ai.models.generateContent(params);
    } catch (error: any) {
      if (error.status === 503 || error.message?.includes("503") || error.message?.includes("UNAVAILABLE") || error.message?.includes("high demand")) {
        if (i === maxRetries - 1) throw error;
        const delay = Math.pow(2, i) * 1000;
        console.log(`Gemini API 503 error, retrying in ${delay}ms...`);
        await new Promise(res => setTimeout(res, delay));
      } else {
        throw error;
      }
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // AI Initialization
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/analyze-food", async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      
      const response = await generateContentWithRetry(ai, {
        model: "gemini-3.5-flash",
        contents: [
          {
            inlineData: {
              data: imageBase64.split(",")[1] || imageBase64,
              mimeType: "image/jpeg"
            }
          },
          "Analyze this food image. Identify the items, estimate portion sizes, and provide approximate calories and macronutrients (Protein, Carbs, Fat)."
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              items: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of identified food items"
              },
              portionSize: { type: Type.STRING },
              calories: { type: Type.NUMBER },
              protein: { type: Type.NUMBER, description: "Protein in grams" },
              carbs: { type: Type.NUMBER, description: "Carbs in grams" },
              fat: { type: Type.NUMBER, description: "Fat in grams" }
            },
            required: ["items", "portionSize", "calories", "protein", "carbs", "fat"]
          }
        }
      });
      
      const jsonStr = response.text?.trim() || "{}";
      res.json(JSON.parse(jsonStr));
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/generate-plan", async (req, res) => {
    try {
      const { stats, type } = req.body;
      
      let prompt = "";
      if (type === "workout") {
        prompt = `Act as an expert fitness and strength coach. Generate a personalized workout plan based on these user stats: ${JSON.stringify(stats)}. Include a 7-day schedule, exercise selection, sets, reps, and progression recommendations. Format the response in clean Markdown.`;
      } else {
        prompt = `Act as an expert nutritionist. Generate a personalized meal plan based on these user stats and goals: ${JSON.stringify(stats)}. Include daily calorie target, macronutrient split, and 3 days of meal examples (Breakfast, Lunch, Dinner, Snacks). Format the response in clean Markdown.`;
      }

      const response = await generateContentWithRetry(ai, {
        model: "gemini-3.5-flash",
        contents: prompt
      });
      
      res.json({ markdown: response.text });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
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
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
