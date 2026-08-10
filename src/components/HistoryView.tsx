import React from "react";
import { RecommendationReport } from "../types";
import { History, Trash2, Calendar, MapPin, Layers, ArrowRight, BookmarkCheck, FileText } from "lucide-react";

interface HistoryViewProps {
  reports: RecommendationReport[];
  onSelectReport: (report: RecommendationReport) => void;
  onClearHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  reports,
  onSelectReport,
  onClearHistory,
}) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <History className="w-6 h-6 text-emerald-600" />
            Consultation History Memory ({reports.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Previous consultation inputs and generated rule recommendations stored in local memory.
          </p>
        </div>

        {reports.length > 0 && (
          <button
            onClick={onClearHistory}
            className="flex items-center space-x-1.5 text-xs text-red-700 hover:text-red-900 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-2 rounded-xl transition font-semibold"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
            <span>Clear Saved Memory</span>
          </button>
        )}
      </div>

      {/* Reports List */}
      {reports.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
          <BookmarkCheck className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-700">No Saved Consultations Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            When you run crop advisory consultations, your inputs and report recommendations will be saved here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((rep, idx) => (
            <div
              key={rep.id || idx}
              onClick={() => onSelectReport(rep)}
              className="bg-white hover:bg-slate-50/80 rounded-2xl p-6 border border-slate-200 hover:border-emerald-300 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-xs text-slate-500 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{new Date(rep.timestamp).toLocaleString()}</span>
                  <span>•</span>
                  <span className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {rep.inputs.region}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {rep.inputs.locationName} Advisory ({rep.inputs.soilType} Soil, pH {rep.inputs.soilPh})
                </h3>

                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium">
                    Season: {rep.inputs.season}
                  </span>
                  <span className="bg-emerald-50 text-emerald-800 font-bold px-2.5 py-1 rounded-md border border-emerald-200">
                    Recommended Crops: {rep.recommendedCrops.map((c) => c.name).join(", ")}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-xs text-emerald-700 font-bold shrink-0">
                <span className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-xl border border-emerald-200">
                  <FileText className="w-4 h-4 text-emerald-600" /> View Report
                  <ArrowRight className="w-4 h-4 ml-1" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
