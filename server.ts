import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Load JSON data files
const loadJsonData = (filename: string) => {
  const filePath = path.join(process.cwd(), "data", filename);
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(content);
    }
  } catch (err) {
    console.error(`Error loading ${filename}:`, err);
  }
  return null;
};

// In-memory history store (also persisted to disk if needed)
let consultationHistory: any[] = [];
const HISTORY_FILE = path.join(process.cwd(), "data", "history.json");

try {
  if (fs.existsSync(HISTORY_FILE)) {
    const data = fs.readFileSync(HISTORY_FILE, "utf-8");
    consultationHistory = JSON.parse(data);
  }
} catch (e) {
  consultationHistory = [];
}

function saveHistoryToDisk() {
  try {
    const dir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(consultationHistory.slice(0, 50), null, 2));
  } catch (err) {
    console.error("Failed to save history:", err);
  }
}

// Coordinate mapping for major Indian states / agricultural regions for weather lookup fallback
const REGION_COORDINATES: Record<string, { lat: number; lon: number; name: string }> = {
  "Punjab": { lat: 30.901, lon: 75.857, name: "Ludhiana, Punjab" },
  "Haryana": { lat: 29.058, lon: 76.085, name: "Hissar, Haryana" },
  "Uttar Pradesh": { lat: 26.846, lon: 80.946, name: "Lucknow, Uttar Pradesh" },
  "Madhya Pradesh": { lat: 23.259, lon: 77.412, name: "Bhopal, Madhya Pradesh" },
  "Maharashtra": { lat: 19.751, lon: 75.713, name: "Aurangabad, Maharashtra" },
  "Gujarat": { lat: 22.309, lon: 70.802, name: "Rajkot, Gujarat" },
  "Rajasthan": { lat: 26.912, lon: 75.787, name: "Jaipur, Rajasthan" },
  "Bihar": { lat: 25.594, lon: 85.137, name: "Patna, Bihar" },
  "West Bengal": { lat: 22.572, lon: 88.363, name: "Kolkata, West Bengal" },
  "Andhra Pradesh": { lat: 16.506, lon: 80.648, name: "Vijayawada, Andhra Pradesh" },
  "Telangana": { lat: 17.385, lon: 78.486, name: "Hyderabad, Telangana" },
  "Karnataka": { lat: 15.317, lon: 75.713, name: "Dharwad, Karnataka" },
  "Tamil Nadu": { lat: 11.127, lon: 78.656, name: "Tiruchirappalli, Tamil Nadu" },
  "Odisha": { lat: 20.296, lon: 85.824, name: "Bhubaneswar, Odisha" },
  "Assam": { lat: 26.144, lon: 91.736, name: "Guwahati, Assam" },
  "Chhattisgarh": { lat: 21.278, lon: 81.866, name: "Raipur, Chhattisgarh" },
  "Kerala": { lat: 10.850, lon: 76.271, name: "Palakkad, Kerala" },
  "Default": { lat: 20.5937, lon: 78.9629, name: "Nagpur, Central India" }
};

// Weather API integration using Open-Meteo
async function fetchWeather(locationQuery?: string, lat?: number, lon?: number) {
  let targetLat = lat;
  let targetLon = lon;
  let locationLabel = locationQuery || "Selected Region";

  if ((targetLat === undefined || targetLon === undefined) && locationQuery) {
    const matchedRegion = REGION_COORDINATES[locationQuery];
    if (matchedRegion) {
      targetLat = matchedRegion.lat;
      targetLon = matchedRegion.lon;
      locationLabel = matchedRegion.name;
    } else {
      // Use Open-Meteo Geocoding
      try {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(locationQuery)}&count=1&language=en&format=json`,
          { signal: AbortSignal.timeout(3000) }
        );
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          if (geoData.results && geoData.results.length > 0) {
            targetLat = geoData.results[0].latitude;
            targetLon = geoData.results[0].longitude;
            locationLabel = `${geoData.results[0].name}, ${geoData.results[0].admin1 || geoData.results[0].country}`;
          }
        }
      } catch (err) {
        console.warn("Geocoding lookup failed:", err);
      }
    }
  }

  // Fallback to default central location if still unassigned
  if (targetLat === undefined || targetLon === undefined) {
    targetLat = REGION_COORDINATES["Default"].lat;
    targetLon = REGION_COORDINATES["Default"].lon;
    locationLabel = REGION_COORDINATES["Default"].name;
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${targetLat}&longitude=${targetLon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=precipitation_probability_max&timezone=auto`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const data = await res.json();
      const current = data.current || {};
      const daily = data.daily || {};
      const rainProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[0] : 15;
      const code = current.weather_code || 0;

      const weatherDescMap: Record<number, string> = {
        0: "Clear Sunny Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Foggy",
        51: "Light Drizzle",
        61: "Slight Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        80: "Rain Showers",
        95: "Thunderstorm"
      };

      return {
        location: locationLabel,
        lat: targetLat,
        lon: targetLon,
        temperatureC: Math.round(current.temperature_2m ?? 28),
        humidity: Math.round(current.relative_humidity_2m ?? 65),
        precipitationMm: current.precipitation ?? 0,
        rainProbabilityPercent: rainProb ?? 10,
        windSpeedKmh: Math.round(current.wind_speed_10m ?? 12),
        weatherCondition: weatherDescMap[code] || "Fair Weather",
        weatherCode: code,
        timestamp: new Date().toISOString()
      };
    }
  } catch (e) {
    console.error("OpenMeteo fetch failed:", e);
  }

  // Simulated fallback in case of network issue
  return {
    location: locationLabel,
    lat: targetLat,
    lon: targetLon,
    temperatureC: 31,
    humidity: 62,
    precipitationMm: 0,
    rainProbabilityPercent: 20,
    windSpeedKmh: 14,
    weatherCondition: "Partly Cloudy (Simulated)",
    weatherCode: 2,
    timestamp: new Date().toISOString()
  };
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", appName: "Regional Crop Advisor" });
});

// GET crop rules
app.get("/api/crop-rules", (req, res) => {
  const rules = loadJsonData("crop_rules.json");
  res.json(rules || []);
});

// GET fertilizer rules
app.get("/api/fertilizer-rules", (req, res) => {
  const rules = loadJsonData("fertilizer_rules.json");
  res.json(rules || {});
});

// GET pest data
app.get("/api/pest-data", (req, res) => {
  const data = loadJsonData("pest_data.json");
  res.json(data || {});
});

// GET live weather
app.get("/api/weather", async (req, res) => {
  const { location, lat, lon } = req.query;
  const weather = await fetchWeather(
    location as string,
    lat ? parseFloat(lat as string) : undefined,
    lon ? parseFloat(lon as string) : undefined
  );
  res.json(weather);
});

// GET history logs
app.get("/api/history", (req, res) => {
  res.json(consultationHistory);
});

// DELETE history logs
app.delete("/api/history", (req, res) => {
  consultationHistory = [];
  saveHistoryToDisk();
  res.json({ success: true, message: "History cleared" });
});

// MAIN RECOMMENDATION LOGIC (Rule Engine)
app.post("/api/recommend", async (req, res) => {
  try {
    const { region, soilType, soilPh, season, locationName } = req.body;

    const phVal = parseFloat(soilPh) || 6.5;
    const cropRules = loadJsonData("crop_rules.json") || [];
    const fertilizerRules = loadJsonData("fertilizer_rules.json") || {};
    const pestData = loadJsonData("pest_data.json") || {};

    // Step 1: Fetch Weather
    const weather = await fetchWeather(locationName || region);

    // Step 2: Filter Crops using Simple If-Else Logic
    const matchedCrops = cropRules.filter((crop: any) => {
      // Match soil type
      const soilMatch = crop.soilTypes.includes(soilType) || crop.soilTypes.includes("All");
      // Match season
      const seasonMatch = crop.seasons.includes(season) || crop.seasons.includes("Whole Year") || crop.seasons.includes("All");
      // Match pH range
      const phMatch = phVal >= crop.minPh && phVal <= crop.maxPh;
      // Match region
      const regionMatch = crop.regions.includes(region) || crop.regions.includes("All");

      return soilMatch && seasonMatch && phMatch && regionMatch;
    });

    // Fallback if no strict match: loosen region check to find potential crops
    let finalCrops = matchedCrops;
    let logicExplanation = "";

    if (finalCrops.length === 0) {
      finalCrops = cropRules.filter((crop: any) => {
        const soilMatch = crop.soilTypes.includes(soilType) || crop.soilTypes.includes("All");
        const seasonMatch = crop.seasons.includes(season) || crop.seasons.includes("Whole Year") || crop.seasons.includes("All");
        const phMatch = phVal >= (crop.minPh - 0.5) && phVal <= (crop.maxPh + 0.5);
        return soilMatch && seasonMatch && phMatch;
      });

      logicExplanation = `Rule Applied: Evaluated [Soil = ${soilType}] AND [Season = ${season}] AND [pH = ${phVal}]. Exact regional match yielded 0 crops, so region constraint was broadened. Found ${finalCrops.length} suitable crop(s).`;
    } else {
      logicExplanation = `Rule Applied: IF Soil = "${soilType}" AND Season = "${season}" AND pH = ${phVal} AND Region = "${region}" THEN recommend ${finalCrops.map((c: any) => c.name).join(", ")}.`;
    }

    // Step 3: Suggest Fertilizer based on pH & Soil
    let selectedPhRule = fertilizerRules.phRules?.find(
      (rule: any) => phVal >= rule.minPh && phVal <= rule.maxPh
    ) || fertilizerRules.phRules?.[2];

    const soilNote = fertilizerRules.soilTypeSpecific?.[soilType] || "Maintain organic compost and balanced NPK.";

    const fertilizerSuggestion = {
      phStatus: selectedPhRule?.status || "Optimal",
      rangeName: selectedPhRule?.rangeName || "Optimal Neutral",
      primaryRecommendation: selectedPhRule?.primaryRecommendation || "Balanced NPK (19-19-19)",
      dosage: selectedPhRule?.dosage || "Standard application rate",
      reasoning: selectedPhRule?.reasoning || "Balanced pH promotes root absorption.",
      additions: selectedPhRule?.additions || ["Farmyard Manure (FYM)", "Zinc Sulfate"],
      soilSpecificAdvice: soilNote
    };

    // Step 4: Irrigation Advice based on Weather Rules
    let irrigationAdvice = {
      action: "Water Every 3 Days",
      reason: "Standard weather conditions.",
      urgency: "Normal",
      tips: "Moisturize root zone during morning or late afternoon."
    };

    if (weather.rainProbabilityPercent >= 60 || weather.precipitationMm > 1.0) {
      irrigationAdvice = {
        action: "No Irrigation Today",
        reason: `High chance of rain (${weather.rainProbabilityPercent}%) or existing precipitation (${weather.precipitationMm}mm).`,
        urgency: "Skip",
        tips: "Avoid overwatering to prevent root rot and nutrient runoff."
      };
    } else if (weather.temperatureC >= 35 && weather.humidity < 45) {
      irrigationAdvice = {
        action: "Water Every 1-2 Days",
        reason: `High temperature (${weather.temperatureC}°C) and low humidity (${weather.humidity}%) increase soil moisture evaporation.`,
        urgency: "High",
        tips: "Apply mulch to retain soil moisture and water during cooler morning hours."
      };
    } else if (weather.temperatureC < 18) {
      irrigationAdvice = {
        action: "Water Every 4-5 Days",
        reason: "Cooler climate reduces plant transpiration and evaporation rates.",
        urgency: "Low",
        tips: "Check topsoil moisture before irrigating."
      };
    }

    // Step 5: Gather Pest Info for Recommended Crops
    const cropPestInfo: Record<string, any[]> = {};
    finalCrops.forEach((crop: any) => {
      const pests = pestData.pests?.[crop.name] || pestData.pests?.["Default / General"] || [];
      cropPestInfo[crop.name] = pests;
    });

    const report = {
      id: `rep_${Date.now()}`,
      timestamp: new Date().toISOString(),
      inputs: {
        region,
        soilType,
        soilPh: phVal,
        season,
        locationName: weather.location
      },
      logicExplanation,
      recommendedCrops: finalCrops,
      fertilizerSuggestion,
      irrigationAdvice,
      weather,
      cropPestInfo
    };

    // Save to history memory
    consultationHistory.unshift(report);
    if (consultationHistory.length > 50) consultationHistory = consultationHistory.slice(0, 50);
    saveHistoryToDisk();

    res.json(report);
  } catch (error: any) {
    console.error("Error generating recommendation:", error);
    res.status(500).json({ error: "Failed to generate recommendation", details: error.message });
  }
});

// Optional Gemini AI Advisor for user custom queries
app.post("/api/ai-advisor", async (req, res) => {
  try {
    const { prompt, context } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: "GEMINI_API_KEY is not configured.",
        reply: "AI key is not set. Please use the predefined rule recommendations above!"
      });
    }

    const systemPrompt = `You are an expert Agricultural & Farming Extension Advisor. 
Answer concisely, practically, and in simple beginner-friendly language for farmers.
Focus on organic farming tips, soil health, crop protection, and sustainable practices.
${context ? `User's Current Farming Context:\n${JSON.stringify(context, null, 2)}` : ""}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    res.json({ reply: response.text });
  } catch (err: any) {
    console.error("Gemini AI Advisor Error:", err);
    res.status(500).json({ error: "AI response failed", details: err.message });
  }
});

// Endpoint to export/download project source code archive
app.get("/api/download-source", (req, res) => {
  try {
    const archiveName = "regional-crop-advisor-source.tar.gz";
    res.setHeader("Content-Type", "application/gzip");
    res.setHeader("Content-Disposition", `attachment; filename="${archiveName}"`);

    const { spawn } = require("child_process");
    const tarProcess = spawn("tar", [
      "-czf",
      "-",
      "--exclude=node_modules",
      "--exclude=dist",
      "--exclude=.git",
      "."
    ], { cwd: process.cwd() });

    tarProcess.stdout.pipe(res);
    tarProcess.stderr.on("data", (data: any) => console.error("tar stderr:", data.toString()));
  } catch (err: any) {
    console.error("Export archive error:", err);
    res.status(500).json({ error: "Failed to generate download archive" });
  }
});

// Vite Middleware & Static Production Handler
async function startServer() {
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
    console.log(`🌾 Regional Crop Advisor Server running on http://localhost:${PORT}`);
  });
}

startServer();
