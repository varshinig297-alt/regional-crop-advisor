import React, { useState } from "react";
import { UserInputForm } from "../types";
import { MapPin, Layers, Thermometer, Calendar, Navigation, ArrowRight, Info, RefreshCw } from "lucide-react";

interface AdvisorFormProps {
  initialValues?: UserInputForm;
  onSubmit: (formData: UserInputForm) => void;
  isLoading: boolean;
}

export const STATES_LIST = [
  "Punjab",
  "Haryana",
  "Uttar Pradesh",
  "Madhya Pradesh",
  "Maharashtra",
  "Gujarat",
  "Rajasthan",
  "Bihar",
  "West Bengal",
  "Andhra Pradesh",
  "Telangana",
  "Karnataka",
  "Tamil Nadu",
  "Odisha",
  "Assam",
  "Chhattisgarh",
  "Kerala",
  "All"
];

export const SOIL_TYPES = [
  { name: "Black", desc: "Vertisol soil, high moisture retention, ideal for Cotton, Soybean" },
  { name: "Red", desc: "Iron rich, well drained, ideal for Groundnut, Pulses, Chili" },
  { name: "Alluvial", desc: "Fertile river plains, ideal for Wheat, Paddy, Rice, Sugarcane" },
  { name: "Clay", desc: "Heavy texture, retains water, ideal for Paddy, Wheat" },
  { name: "Sandy", desc: "Light, coarse texture, well drained, ideal for Groundnut, Watermelon" },
  { name: "Loamy", desc: "Balanced silt/sand/clay, highly fertile for Maize, Tomato" },
  { name: "Laterite", desc: "Acidic, porous, ideal for Tea, Plantation crops" },
  { name: "Silt", desc: "Fine texture, retains moisture well, ideal for Potato, Wheat" }
];

export const SEASONS = [
  { name: "Kharif", period: "Monsoon (June - October)", crops: "Cotton, Rice, Maize, Soybean" },
  { name: "Rabi", period: "Winter/Spring (October - March)", crops: "Wheat, Mustard, Gram, Potato" },
  { name: "Zaid", period: "Summer (March - June)", crops: "Watermelon, Groundnut, Vegetables" },
  { name: "Whole Year", period: "Perennial / Multi-season", crops: "Sugarcane, Tomato, Spices" }
];

export const AdvisorForm: React.FC<AdvisorFormProps> = ({
  initialValues,
  onSubmit,
  isLoading,
}) => {
  const [formData, setFormData] = useState<UserInputForm>({
    region: initialValues?.region || "Punjab",
    soilType: initialValues?.soilType || "Alluvial",
    soilPh: initialValues?.soilPh ?? 6.8,
    season: initialValues?.season || "Kharif",
    locationName: initialValues?.locationName || "Ludhiana",
  });

  const [isLocating, setIsLocating] = useState(false);

  const handlePhChange = (val: number) => {
    setFormData((prev) => ({ ...prev, soilPh: parseFloat(val.toFixed(1)) }));
  };

  const getPhBadge = (ph: number) => {
    if (ph < 6.0) return { label: "Acidic Soil", color: "bg-amber-100 text-amber-800 border-amber-300" };
    if (ph <= 7.5) return { label: "Optimal / Neutral Soil", color: "bg-emerald-100 text-emerald-800 border-emerald-300" };
    return { label: "Alkaline Soil", color: "bg-indigo-100 text-indigo-800 border-indigo-300" };
  };

  const phBadge = getPhBadge(Number(formData.soilPh));

  const handleGeoLocation = () => {
    if ("geolocation" in navigator) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const geoRes = await fetch(
              `https://geocoding-api.open-meteo.com/v1/search?latitude=${latitude}&longitude=${longitude}&count=1&language=en`
            );
            if (geoRes.ok) {
              const data = await geoRes.json();
              if (data.results && data.results[0]) {
                const place = data.results[0].name;
                const state = data.results[0].admin1 || formData.region;
                setFormData((prev) => ({
                  ...prev,
                  locationName: place,
                  region: STATES_LIST.includes(state) ? state : prev.region,
                }));
              }
            }
          } catch (e) {
            console.warn("GPS reverse lookup failed:", e);
          } finally {
            setIsLocating(false);
          }
        },
        () => {
          setIsLocating(false);
          alert("Location permission denied. Please enter your city manually.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
      {/* Form Header Banner */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 border-b border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded border border-emerald-500/30">
              Input Parameters
            </span>
            <h2 className="text-2xl font-bold mt-2 text-white">Regional Crop Consultation Form</h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Enter region, soil attributes, cropping season, and city location to calculate rule-based agricultural recommendations.
            </p>
          </div>
          <div className="hidden lg:block bg-slate-800/80 p-3.5 rounded-lg border border-slate-700/80 text-xs text-slate-300 space-y-1">
            <div className="font-semibold text-white flex items-center gap-1.5">
              <Info className="w-4 h-4 text-emerald-400" />
              <span>Rule Logic Pipeline</span>
            </div>
            <p className="text-[11px] leading-tight text-slate-400 font-mono">
              1. Soil + Season match → Recommend Crop<br />
              2. Soil pH status → Suggest Fertilizer<br />
              3. Weather forecast → Irrigation Advice
            </p>
          </div>
        </div>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* 1. Region / State */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              1. Select State / Region
            </label>
            <select
              value={formData.region}
              onChange={(e) => setFormData({ ...formData, region: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
            >
              {STATES_LIST.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500">Matches crop regional adaptability rules.</p>
          </div>

          {/* 2. City / Location for Weather */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-teal-600" />
                2. City / Location (For Weather API)
              </span>
              <button
                type="button"
                onClick={handleGeoLocation}
                disabled={isLocating}
                className="text-xs text-emerald-700 hover:text-emerald-900 font-medium flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200 transition"
              >
                <RefreshCw className={`w-3 h-3 ${isLocating ? "animate-spin" : ""}`} />
                <span>{isLocating ? "Detecting..." : "GPS Detect"}</span>
              </button>
            </label>
            <input
              type="text"
              value={formData.locationName}
              onChange={(e) => setFormData({ ...formData, locationName: e.target.value })}
              placeholder="e.g. Ludhiana, Nagpur, Patna, Jaipur"
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
            />
            <p className="text-xs text-slate-500">Fetches live forecast & rain probability for irrigation advice.</p>
          </div>

          {/* 3. Soil Type */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              3. Soil Type
            </label>
            <select
              value={formData.soilType}
              onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
            >
              {SOIL_TYPES.map((soil) => (
                <option key={soil.name} value={soil.name}>
                  {soil.name} Soil ({soil.desc.split(",")[0]})
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 italic">
              {SOIL_TYPES.find((s) => s.name === formData.soilType)?.desc}
            </p>
          </div>

          {/* 4. Season */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              4. Cropping Season
            </label>
            <select
              value={formData.season}
              onChange={(e) => setFormData({ ...formData, season: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
            >
              {SEASONS.map((season) => (
                <option key={season.name} value={season.name}>
                  {season.name} - {season.period}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500">
              Typical crops: {SEASONS.find((s) => s.name === formData.season)?.crops}
            </p>
          </div>
        </div>

        {/* 5. Soil pH Slider */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-amber-600" />
              5. Soil pH Level ({formData.soilPh})
            </label>
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border ${phBadge.color}`}
            >
              {phBadge.label}
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-xs font-bold text-amber-700">3.5 (Acidic)</span>
            <input
              type="range"
              min="3.5"
              max="10.0"
              step="0.1"
              value={formData.soilPh}
              onChange={(e) => handlePhChange(parseFloat(e.target.value))}
              className="w-full h-3 bg-gradient-to-r from-amber-400 via-emerald-400 to-indigo-400 rounded-lg appearance-none cursor-pointer accent-emerald-800"
            />
            <span className="text-xs font-bold text-indigo-700">10.0 (Alkaline)</span>
            <input
              type="number"
              min="3.5"
              max="10.0"
              step="0.1"
              value={formData.soilPh}
              onChange={(e) => handlePhChange(parseFloat(e.target.value) || 6.5)}
              className="w-20 bg-white border border-slate-300 rounded-lg px-2 py-1 text-center font-bold text-sm text-slate-800"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px] text-center pt-1 font-medium">
            <div className="bg-amber-50 text-amber-800 p-2 rounded-lg border border-amber-200">
              pH &lt; 6.0: Needs Lime / Carbonate
            </div>
            <div className="bg-emerald-50 text-emerald-800 p-2 rounded-lg border border-emerald-200">
              pH 6.0 - 7.5: Optimal Balanced NPK
            </div>
            <div className="bg-indigo-50 text-indigo-800 p-2 rounded-lg border border-indigo-200">
              pH &gt; 7.5: Needs Gypsum / Sulfur
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-6 rounded-lg shadow-xs transition-all duration-150 flex items-center justify-center space-x-2 group disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-200" />
                <span className="text-sm font-semibold">Evaluating Crop Rules & Live Weather...</span>
              </>
            ) : (
              <>
                <span className="text-sm font-semibold">Generate Crop Recommendation Report</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-emerald-200" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
