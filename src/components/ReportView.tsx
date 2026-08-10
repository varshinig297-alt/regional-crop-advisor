import React, { useState } from "react";
import { RecommendationReport } from "../types";
import {
  CloudSun,
  Droplets,
  Sprout,
  FlaskConical,
  Bug,
  HelpCircle,
  Clock,
  ArrowLeft,
  Printer,
  Download,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Wind,
  Layers,
  MapPin,
  Calendar
} from "lucide-react";

interface ReportViewProps {
  report: RecommendationReport;
  onNewSearch: () => void;
  onAskAi: (cropName: string) => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  report,
  onNewSearch,
  onAskAi,
}) => {
  // Guard if report data is missing
  if (!report || !report.inputs) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-4 shadow-xs">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800">No report data available</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Please run a consultation form to generate a crop recommendation report.
        </p>
        <button
          onClick={onNewSearch}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2 rounded-lg transition"
        >
          Go to Advisor Form
        </button>
      </div>
    );
  }

  const [activeCropTab, setActiveCropTab] = useState<string>(
    report.recommendedCrops?.[0]?.name || "General"
  );

  const {
    inputs,
    logicExplanation,
    recommendedCrops = [],
    fertilizerSuggestion,
    irrigationAdvice,
    weather,
    cropPestInfo = {},
  } = report;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    try {
      window.print();
    } catch (e) {
      console.error("Print/PDF generation failed:", e);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn print:space-y-4">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
        <button
          onClick={onNewSearch}
          className="flex items-center space-x-2 text-slate-700 hover:text-emerald-800 bg-white hover:bg-slate-50 border border-slate-300 px-4 py-2 rounded-xl text-sm font-semibold transition shadow-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-600" />
          <span>Modify Inputs / New Search</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-semibold transition shadow-sm cursor-pointer"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            <span>Print Report</span>
          </button>

          <button
            onClick={handleDownloadPdf}
            className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4 text-white" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Overview Banner / Summary Header */}
      <div className="bg-slate-900 text-white rounded-xl p-6 sm:p-8 shadow-xs border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              <span className="bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20">
                Consultation Result
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">{new Date(report.timestamp).toLocaleString()}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Advisory Report for {inputs.region} ({inputs.locationName})
            </h2>

            {/* Farmer Details / Land Analysis Inputs */}
            <div className="flex flex-wrap gap-2 pt-2 text-xs font-medium text-slate-300">
              <span className="bg-slate-800 px-3 py-1 rounded-md border border-slate-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Region: <strong className="text-white">{inputs.region} ({inputs.locationName})</strong>
              </span>
              <span className="bg-slate-800 px-3 py-1 rounded-md border border-slate-700 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-400" /> Soil: <strong className="text-white">{inputs.soilType}</strong>
              </span>
              <span className="bg-slate-800 px-3 py-1 rounded-md border border-slate-700 flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5 text-emerald-400" /> pH: <strong className="text-white">{inputs.soilPh}</strong>
              </span>
              <span className="bg-slate-800 px-3 py-1 rounded-md border border-slate-700 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" /> Season: <strong className="text-white">{inputs.season}</strong>
              </span>
              {inputs.nitrogen !== undefined && (
                <span className="bg-slate-800 px-3 py-1 rounded-md border border-slate-700 flex items-center gap-1.5">
                  N: <strong className="text-white">{inputs.nitrogen}</strong>
                </span>
              )}
              {inputs.phosphorus !== undefined && (
                <span className="bg-slate-800 px-3 py-1 rounded-md border border-slate-700 flex items-center gap-1.5">
                  P: <strong className="text-white">{inputs.phosphorus}</strong>
                </span>
              )}
              {inputs.potassium !== undefined && (
                <span className="bg-slate-800 px-3 py-1 rounded-md border border-slate-700 flex items-center gap-1.5">
                  K: <strong className="text-white">{inputs.potassium}</strong>
                </span>
              )}
            </div>
          </div>

          <div className="bg-slate-800/80 p-4 rounded-lg border border-slate-700 text-xs space-y-1.5 max-w-sm">
            <div className="text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Rule Engine Status
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Successfully matched <strong>{recommendedCrops.length} suitable crop(s)</strong> based on regional soil texture and local weather forecasts.
            </p>
          </div>
        </div>
      </div>

      {/* Logic Explanation Box */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm text-amber-900">
        <div className="flex items-start space-x-3">
          <HelpCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-amber-900">Applied Rule Engine Logic:</h4>
            <p className="text-xs font-mono bg-white/80 p-2.5 rounded-lg border border-amber-200 text-amber-950">
              {logicExplanation}
            </p>
          </div>
        </div>
      </div>

      {/* Grid Section: 1. Weather & Irrigation, 2. Fertilizer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Weather & Irrigation Advice Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <CloudSun className="w-5 h-5 text-teal-600" />
              Live Weather & Irrigation Advice
            </h3>
            <span className="text-xs font-semibold bg-teal-50 text-teal-800 px-2.5 py-1 rounded-full border border-teal-200">
              API Live Sync
            </span>
          </div>

          {/* Irrigation Banner */}
          <div
            className={`p-4 rounded-xl border flex items-start space-x-3 ${
              irrigationAdvice.urgency === "Skip"
                ? "bg-blue-50 border-blue-200 text-blue-900"
                : irrigationAdvice.urgency === "High"
                ? "bg-amber-50 border-amber-200 text-amber-900"
                : "bg-emerald-50 border-emerald-200 text-emerald-900"
            }`}
          >
            {irrigationAdvice.urgency === "Skip" ? (
              <Droplets className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
            ) : irrigationAdvice.urgency === "High" ? (
              <Flame className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <Sprout className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Irrigation Directive
              </div>
              <div className="text-lg font-extrabold text-slate-900">
                {irrigationAdvice.action}
              </div>
              <p className="text-xs font-medium mt-1 leading-snug">
                {irrigationAdvice.reason}
              </p>
              <p className="text-[11px] text-slate-600 mt-1 italic">
                Tip: {irrigationAdvice.tips}
              </p>
            </div>
          </div>

          {/* Weather Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium block">Temperature</span>
              <span className="text-lg font-bold text-slate-800">{weather.temperatureC}°C</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium block">Humidity</span>
              <span className="text-lg font-bold text-slate-800">{weather.humidity}%</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium block">Rain Chance</span>
              <span className="text-lg font-bold text-blue-700">{weather.rainProbabilityPercent}%</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium block">Wind Speed</span>
              <span className="text-lg font-bold text-slate-800">{weather.windSpeedKmh} km/h</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 text-right">
            Condition: {weather.weatherCondition} • Location: {weather.location}
          </p>
        </div>

        {/* Fertilizer Suggestion Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-indigo-600" />
              Fertilizer Suggestion
            </h3>
            <span className="text-xs font-semibold bg-indigo-50 text-indigo-800 px-2.5 py-1 rounded-full border border-indigo-200">
              pH {fertilizerSuggestion.phStatus}
            </span>
          </div>

          <div className="bg-indigo-50/70 border border-indigo-100 p-4 rounded-xl space-y-2">
            <div className="text-xs font-semibold text-indigo-900 uppercase tracking-wider">
              Primary Fertilizer Recommendation
            </div>
            <div className="text-base font-bold text-indigo-950">
              {fertilizerSuggestion.primaryRecommendation}
            </div>
            <div className="text-xs text-indigo-800">
              <strong>Dosage:</strong> {fertilizerSuggestion.dosage}
            </div>
            <p className="text-xs text-slate-600 pt-1">
              <strong>Reasoning:</strong> {fertilizerSuggestion.reasoning}
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-700 uppercase">
              Recommended Additions & Micronutrients:
            </h4>
            <div className="flex flex-wrap gap-2">
              {fertilizerSuggestion.additions.map((item, idx) => (
                <span
                  key={idx}
                  className="bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold px-2.5 py-1 rounded-lg"
                >
                  + {item}
                </span>
              ))}
            </div>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700">
            <strong>Soil-Specific Note ({inputs.soilType}):</strong> {fertilizerSuggestion.soilSpecificAdvice}
          </div>
        </div>
      </div>

      {/* Recommended Crops Section */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sprout className="w-6 h-6 text-emerald-600" />
              Recommended Crops ({recommendedCrops.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Matched based on soil texture ({inputs.soilType}), pH ({inputs.soilPh}), and season ({inputs.season}).
            </p>
          </div>
        </div>

        {recommendedCrops.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
            <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No exact crops matched your strict filter.</p>
            <p className="text-xs text-slate-500 mt-1">Try broadening your season or soil type choice.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendedCrops.map((crop) => (
              <div
                key={crop.id}
                className="bg-slate-50/80 hover:bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-300 shadow-sm hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-200">
                        {crop.category}
                      </span>
                      <h4 className="text-lg font-bold text-slate-900 mt-1">{crop.name}</h4>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {crop.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-400 font-semibold block flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" /> Duration
                      </span>
                      <span className="font-bold text-slate-800">{crop.durationDays}</span>
                    </div>

                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-400 font-semibold block flex items-center gap-1">
                        <Droplets className="w-3 h-3 text-blue-500" /> Water Needs
                      </span>
                      <span className="font-bold text-slate-800">{crop.waterRequirement}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl text-xs text-emerald-950">
                    <strong>Farming Tip:</strong> {crop.tips}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-medium">
                    Optimal pH: {crop.minPh} - {crop.maxPh}
                  </span>
                  <button
                    onClick={() => onAskAi(crop.name)}
                    className="text-xs text-emerald-700 font-bold hover:text-emerald-900 flex items-center gap-1 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 transition"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Ask AI Tips</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pest & Disease Management Section */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Bug className="w-6 h-6 text-red-600" />
              Pest & Disease Management Rules
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Specific pest alerts, organic prevention, and chemical treatments for recommended crops.
            </p>
          </div>

          {/* Crop Switcher Tabs */}
          {recommendedCrops.length > 0 && (
            <div className="flex items-center space-x-1 overflow-x-auto bg-slate-100 p-1 rounded-xl">
              {recommendedCrops.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCropTab(c.name)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    activeCropTab === c.name
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected Crop Pest List */}
        {(() => {
          const pests = cropPestInfo[activeCropTab] || cropPestInfo[recommendedCrops[0]?.name] || [];
          if (pests.length === 0) {
            return (
              <p className="text-xs text-slate-500 p-4">
                No specific high-severity pests recorded for {activeCropTab}. Maintain standard crop hygiene.
              </p>
            );
          }

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pests.map((pest: any, i: number) => (
                <div
                  key={i}
                  className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase bg-red-100 text-red-800 px-2 py-0.5 rounded border border-red-200">
                        {pest.type}
                      </span>
                      <h4 className="text-base font-bold text-slate-900 mt-1">{pest.name}</h4>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700">
                    <strong>Symptoms:</strong> {pest.symptoms}
                  </p>

                  <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5 text-xs">
                    <div className="text-emerald-800 font-semibold flex items-center gap-1">
                      <Sprout className="w-3.5 h-3.5 text-emerald-600" /> Organic Prevention & Treatment
                    </div>
                    <p className="text-slate-600">{pest.prevention}</p>
                    <p className="text-slate-700 font-medium">Bio-Spray: {pest.organicTreatment}</p>
                  </div>

                  <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200 space-y-1 text-xs">
                    <div className="text-amber-900 font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Recommended Chemical Control
                    </div>
                    <p className="text-amber-950 font-medium">{pest.chemicalTreatment}</p>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
      </div>
    </div>
  );
};
