const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenAI } = require("@google/genai");
const path = require("path");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.GEMINI_API_KEY) {
  console.warn("Warning: GEMINI_API_KEY is not set in .env");
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1",
});

app.use(cors());
app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/advice", async (req, res) => {
  try {
    const {
      mood,
      stressLevel,
      sleepHours,
      socialConnection,
      workPressure,
      mainConcern,
      goals
    } = req.body;

    const prompt = `
You are a compassionate, practical mental health coach.

The user has shared:
- Current mood: ${mood}
- Stress level (1-10): ${stressLevel}
- Average sleep (hours): ${sleepHours}
- Feeling of social connection: ${socialConnection}
- Work/study pressure: ${workPressure}
- Main concern: ${mainConcern}
- Goals / what they'd like to improve: ${goals}

Give clear, **specific, actionable** suggestions for the next 1–3 days, focused on:
1) Small steps they can take today
2) Short routines or habits for this week
3) When they should consider talking to a professional or trusted person

Keep the tone:
- Warm, non-judgmental
- Practical and realistic
- No diagnosis, no medical claims

Answer in markdown with short sections and bullet points.
`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    const text = result.text;

    res.json({ advice: text });
  } catch (err) {
    console.error("Error calling Gemini API:", err);
    res.status(500).json({
      error: "Failed to get advice from Gemini. Please try again.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

