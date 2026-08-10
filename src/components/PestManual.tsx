import React, { useState, useEffect } from "react";
import { Bug, Search, ShieldCheck, AlertTriangle, Sprout, CheckCircle2 } from "lucide-react";

export const PestManual: React.FC = () => {
  const [pestData, setPestData] = useState<Record<string, any[]>>({});
  const [selectedCrop, setSelectedCrop] = useState<string>("Cotton (Kapás)");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/pest-data")
      .then((res) => res.json())
      .then((data) => {
        if (data.pests) {
          setPestData(data.pests);
          const crops = Object.keys(data.pests);
          if (crops.length > 0) setSelectedCrop(crops[0]);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const cropsList = Object.keys(pestData);

  const currentPests = (pestData[selectedCrop] || []).filter((pest) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      pest.name.toLowerCase().includes(q) ||
      pest.symptoms.toLowerCase().includes(q) ||
      pest.type.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Bug className="w-6 h-6 text-red-600" />
              Pest & Disease Control Manual
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Comprehensive reference guide for organic prevention and chemical control.
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pest, symptom, treatment..."
              className="bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-4 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:bg-white transition w-full sm:w-64"
            />
          </div>
        </div>

        {/* Crop Select Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pt-2 pb-1 no-scrollbar">
          {cropsList.map((cropName) => (
            <button
              key={cropName}
              onClick={() => setSelectedCrop(cropName)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                selectedCrop === cropName
                  ? "bg-red-700 text-white shadow-sm"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {cropName}
            </button>
          ))}
        </div>
      </div>

      {/* Pest Cards */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
          Loading pest directory...
        </div>
      ) : currentPests.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200">
          <p className="text-sm font-semibold text-slate-700">No pests found matching "{searchQuery}"</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {currentPests.map((pest, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase bg-red-100 text-red-800 px-2.5 py-1 rounded-md border border-red-200">
                      {pest.type}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-2">{pest.name}</h3>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
                  <strong className="text-slate-900 font-bold block">Key Symptoms:</strong>
                  <p>{pest.symptoms}</p>
                </div>

                <div className="p-4 bg-emerald-50/80 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-2">
                  <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <Sprout className="w-4 h-4 text-emerald-600" /> Organic & IPM Prevention
                  </div>
                  <p className="text-emerald-900">{pest.prevention}</p>
                  <p className="text-emerald-950 font-semibold pt-1 border-t border-emerald-200/60">
                    Bio-Spray: {pest.organicTreatment}
                  </p>
                </div>

                <div className="p-4 bg-amber-50/80 rounded-xl border border-amber-200 text-xs text-amber-950 space-y-1.5">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" /> Chemical Control
                  </div>
                  <p className="font-medium text-amber-950">{pest.chemicalTreatment}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Target Crop: {selectedCrop}</span>
                <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Guidelines
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
