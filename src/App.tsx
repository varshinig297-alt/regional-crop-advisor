import React, { useState, useEffect } from "react";
import { UserInputForm, RecommendationReport } from "./types";
import { Header } from "./components/Header";
import { AdvisorForm } from "./components/AdvisorForm";
import { ReportView } from "./components/ReportView";
import { WeatherWidget } from "./components/WeatherWidget";
import { PestManual } from "./components/PestManual";
import { HistoryView } from "./components/HistoryView";
import { RuleVisualizer } from "./components/RuleVisualizer";
import { AiAssistantView } from "./components/AiAssistantView";
import { Download } from "lucide-react";

const LOCAL_STORAGE_LAST_REPORT_KEY = "regional_crop_advisor_last_report";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("advisor");
  const [currentReport, setCurrentReport] = useState<RecommendationReport | null>(null);
  const [historyReports, setHistoryReports] = useState<RecommendationReport[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedAiCrop, setSelectedAiCrop] = useState<string>("");

  // Load history & last saved report on initial mount
  useEffect(() => {
    // 1. Try fetching history from server
    fetch("/api/history")
      .then((res) => res.json())
      .then((data: RecommendationReport[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setHistoryReports(data);
          if (!currentReport) {
            setCurrentReport(data[0]); // Load last saved report on revisit
          }
        }
      })
      .catch((err) => console.warn("Server history fetch failed:", err));

    // 2. Check local storage as fallback
    try {
      const savedLocal = localStorage.getItem(LOCAL_STORAGE_LAST_REPORT_KEY);
      if (savedLocal) {
        const parsed = JSON.parse(savedLocal);
        if (parsed && !currentReport) {
          setCurrentReport(parsed);
        }
      }
    } catch (e) {
      console.warn("Local storage parse failed:", e);
    }
  }, []);

  const handleFormSubmit = async (formData: UserInputForm) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        const report: RecommendationReport = await res.json();
        setCurrentReport(report);
        setHistoryReports((prev) => [report, ...prev]);

        // Save to LocalStorage memory
        try {
          localStorage.setItem(LOCAL_STORAGE_LAST_REPORT_KEY, JSON.stringify(report));
        } catch (err) {
          console.warn("Failed to set local storage:", err);
        }
      } else {
        alert("Failed to evaluate crop rules. Please check inputs.");
      }
    } catch (e) {
      console.error("Error submitting consultation form:", e);
      alert("Network error connecting to advisor rule engine.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectReportFromHistory = (report: RecommendationReport) => {
    setCurrentReport(report);
    setActiveTab("advisor");
  };

  const handleClearHistory = () => {
    fetch("/api/history", { method: "DELETE" })
      .then(() => {
        setHistoryReports([]);
        localStorage.removeItem(LOCAL_STORAGE_LAST_REPORT_KEY);
      })
      .catch((err) => console.error("Failed to clear server history:", err));
  };

  const handleAskAiForCrop = (cropName: string) => {
    setSelectedAiCrop(cropName);
    setActiveTab("ai");
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans antialiased flex flex-col selection:bg-emerald-100 selection:text-emerald-900">
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={historyReports.length}
        hasLastReport={!!currentReport}
        onLoadLastReport={() => {
          if (currentReport) setActiveTab("advisor");
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {activeTab === "advisor" && (
          <>
            {currentReport ? (
              <ReportView
                report={currentReport}
                onNewSearch={() => setCurrentReport(null)}
                onAskAi={handleAskAiForCrop}
              />
            ) : (
              <AdvisorForm
                onSubmit={handleFormSubmit}
                isLoading={isLoading}
              />
            )}
          </>
        )}

        {activeTab === "weather" && <WeatherWidget />}

        {activeTab === "pests" && <PestManual />}

        {activeTab === "history" && (
          <HistoryView
            reports={historyReports}
            onSelectReport={handleSelectReportFromHistory}
            onClearHistory={handleClearHistory}
          />
        )}

        {activeTab === "visualizer" && <RuleVisualizer />}

        {activeTab === "ai" && <AiAssistantView initialCropContext={selectedAiCrop} />}
      </main>

      {/* Clean Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs py-6 mt-12 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="flex items-center gap-1.5 text-slate-400">
            🌾 <strong>Regional Crop Advisor</strong> • Simple Rule-Based Agriculture & Weather Extension System
          </p>
          <p className="text-slate-500">
            Built with React, Express, Open-Meteo Weather API & Gemini AI
          </p>
        </div>
      </footer>
    </div>
  );
}
