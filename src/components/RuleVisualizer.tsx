import React, { useState } from "react";
import { Code2, Play } from "lucide-react";

export const RuleVisualizer: React.FC = () => {
  const [testSoil, setTestSoil] = useState("Black");
  const [testSeason, setTestSeason] = useState("Kharif");
  const [testPh, setTestPh] = useState(5.8);
  const [testRain, setTestRain] = useState(75);

  // Evaluate rule live
  let cropResult = "Unknown";
  if (testSoil === "Black" && testSeason === "Kharif") {
    cropResult = "Cotton & Maize";
  } else if (testSoil === "Alluvial" && testSeason === "Rabi") {
    cropResult = "Wheat & Mustard";
  } else if (testSoil === "Sandy" && testSeason === "Zaid") {
    cropResult = "Watermelon & Groundnut";
  } else {
    cropResult = "Soybean & Pulses";
  }

  let fertResult = "Standard NPK";
  if (testPh < 6.0) {
    fertResult = "Lime (Calcium Carbonate)";
  } else if (testPh > 7.5) {
    fertResult = "Gypsum / Elemental Sulfur";
  } else {
    fertResult = "Balanced NPK (19-19-19)";
  }

  let irrResult = "Water Every 3 Days";
  if (testRain > 70) {
    irrResult = "Skip Watering (High Rain Chance)";
  } else {
    irrResult = "Water Every 3 Days";
  }

  return (
    <div className="space-y-8">
      {/* Visualizer Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-100 rounded-xl text-emerald-800">
            <Code2 className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Beginner Rule & Algorithm Visualizer
            </h2>
            <p className="text-xs text-slate-500">
              Demonstrates the clean rule evaluation logic without complex black-box machine learning.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Rule Sandbox */}
      <div className="max-w-3xl mx-auto">
        {/* Live Rule Sandbox Simulator */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Play className="w-5 h-5 text-emerald-600" />
              Live Rule Sandbox
            </h3>
            <p className="text-xs text-slate-500">
              Test input conditions and watch rule outputs change dynamically.
            </p>
          </div>

          <div className="space-y-4 text-xs">
            {/* Input 1: Soil */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">Soil Type</label>
              <select
                value={testSoil}
                onChange={(e) => setTestSoil(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
              >
                <option value="Black">Black Soil</option>
                <option value="Alluvial">Alluvial Soil</option>
                <option value="Sandy">Sandy Soil</option>
                <option value="Red">Red Soil</option>
              </select>
            </div>

            {/* Input 2: Season */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">Season</label>
              <select
                value={testSeason}
                onChange={(e) => setTestSeason(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2"
              >
                <option value="Kharif">Kharif (Monsoon)</option>
                <option value="Rabi">Rabi (Winter)</option>
                <option value="Zaid">Zaid (Summer)</option>
              </select>
            </div>

            {/* Input 3: pH */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">Soil pH ({testPh})</label>
              <input
                type="range"
                min="4.0"
                max="9.0"
                step="0.1"
                value={testPh}
                onChange={(e) => setTestPh(parseFloat(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </div>

            {/* Input 4: Rain % */}
            <div>
              <label className="font-bold text-slate-800 block mb-1">Rain Chance ({testRain}%)</label>
              <input
                type="range"
                min="0"
                max="100"
                value={testRain}
                onChange={(e) => setTestRain(parseInt(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>
          </div>

          {/* Evaluated Output */}
          <div className="p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs space-y-2 border border-slate-800">
            <div className="text-emerald-400 font-bold border-b border-slate-800 pb-1">
              // Evaluated Output Rules:
            </div>
            <div>
              <span className="text-amber-300">Recommended Crop:</span> <strong>{cropResult}</strong>
            </div>
            <div>
              <span className="text-indigo-300">Fertilizer:</span> <strong>{fertResult}</strong>
            </div>
            <div>
              <span className="text-blue-300">Irrigation:</span> <strong>{irrResult}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
