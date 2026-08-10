import React, { useState, useEffect } from "react";
import { WeatherInfo } from "../types";
import { CloudSun, Search, MapPin, Droplets, Wind, RefreshCw, Thermometer, Navigation, AlertCircle } from "lucide-react";

const DEFAULT_WEATHER: WeatherInfo = {
  location: "Ludhiana, Punjab",
  lat: 30.901,
  lon: 75.857,
  temperatureC: 32,
  humidity: 65,
  precipitationMm: 0,
  rainProbabilityPercent: 20,
  windSpeedKmh: 12,
  weatherCondition: "Partly Cloudy",
  weatherCode: 2,
  timestamp: new Date().toISOString()
};

export const WeatherWidget: React.FC = () => {
  const [cityInput, setCityInput] = useState("Ludhiana");
  const [weather, setWeather] = useState<WeatherInfo | null>(DEFAULT_WEATHER);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCityWeather = async (query: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/weather?location=${encodeURIComponent(query)}`, {
        signal: AbortSignal.timeout(5000)
      });
      if (res.ok) {
        const data = await res.json();
        setWeather(data);
      } else {
        setError("Unable to fetch weather data. Please try again later.");
        if (!weather) setWeather(DEFAULT_WEATHER);
      }
    } catch (err) {
      setError("Unable to fetch weather data. Please try again later.");
      if (!weather) setWeather(DEFAULT_WEATHER);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCityWeather("Ludhiana");
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (cityInput.trim()) {
      fetchCityWeather(cityInput.trim());
    }
  };

  const handleGeoDetect = () => {
    if ("geolocation" in navigator) {
      setLoading(true);
      setError(null);

      const geoTimer = setTimeout(() => {
        setLoading(false);
        setError("Unable to fetch weather data. Please try again later.");
      }, 6000);

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          clearTimeout(geoTimer);
          try {
            const { latitude, longitude } = pos.coords;
            const res = await fetch(`/api/weather?lat=${latitude}&lon=${longitude}`, {
              signal: AbortSignal.timeout(5000)
            });
            if (res.ok) {
              const data = await res.json();
              setWeather(data);
              setCityInput(data.location.split(",")[0]);
            } else {
              setError("Unable to fetch weather data. Please try again later.");
            }
          } catch (e) {
            setError("Unable to fetch weather data. Please try again later.");
          } finally {
            setLoading(false);
          }
        },
        () => {
          clearTimeout(geoTimer);
          setLoading(false);
          setError("Unable to fetch weather data. Please try again later.");
        },
        { timeout: 5000 }
      );
    } else {
      setError("Unable to fetch weather data. Please try again later.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <CloudSun className="w-6 h-6 text-teal-600" />
              Live Weather Dashboard
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Powered by Open-Meteo real-time meteorological API.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="Search city/region..."
                className="bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-4 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-4 py-2 rounded-xl transition shadow-sm"
            >
              Search
            </button>
            <button
              type="button"
              onClick={handleGeoDetect}
              title="Detect GPS location"
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-xl border border-slate-300 transition"
            >
              <Navigation className="w-4 h-4 text-slate-700" />
            </button>
          </form>
        </div>
      </div>

      {/* Main Weather Card */}
      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-teal-600 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-700">Fetching live weather data...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 p-6 rounded-2xl border border-red-200 text-center text-red-800 space-y-2">
          <AlertCircle className="w-6 h-6 text-red-600 mx-auto" />
          <p className="text-sm font-bold">{error}</p>
        </div>
      ) : weather ? (
        <div className="bg-gradient-to-br from-teal-900 via-emerald-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md border border-teal-800 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-teal-800/80 pb-6">
            <div>
              <div className="flex items-center space-x-2 text-teal-300 text-xs font-semibold uppercase">
                <MapPin className="w-4 h-4 text-teal-400" />
                <span>{weather.location}</span>
              </div>
              <h3 className="text-3xl font-black mt-1 text-white">{weather.weatherCondition}</h3>
            </div>

            <div className="text-right">
              <div className="text-5xl font-black tracking-tight text-emerald-300">
                {weather.temperatureC}°C
              </div>
              <span className="text-xs text-teal-200 font-medium">Current Temperature</span>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15 text-center">
              <Droplets className="w-5 h-5 text-blue-300 mx-auto mb-1" />
              <span className="text-xs text-teal-200 block font-medium">Humidity</span>
              <span className="text-xl font-bold text-white">{weather.humidity}%</span>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15 text-center">
              <CloudSun className="w-5 h-5 text-amber-300 mx-auto mb-1" />
              <span className="text-xs text-teal-200 block font-medium">Rain Probability</span>
              <span className="text-xl font-bold text-amber-300">{weather.rainProbabilityPercent}%</span>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15 text-center">
              <Droplets className="w-5 h-5 text-teal-300 mx-auto mb-1" />
              <span className="text-xs text-teal-200 block font-medium">Precipitation</span>
              <span className="text-xl font-bold text-white">{weather.precipitationMm} mm</span>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15 text-center">
              <Wind className="w-5 h-5 text-emerald-300 mx-auto mb-1" />
              <span className="text-xs text-teal-200 block font-medium">Wind Speed</span>
              <span className="text-xl font-bold text-white">{weather.windSpeedKmh} km/h</span>
            </div>
          </div>

          {/* Irrigation Rule Card */}
          <div className="bg-white/10 backdrop-blur-md p-5 rounded-xl border border-white/20 space-y-2">
            <h4 className="text-sm font-bold text-teal-200 flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-emerald-300" />
              Irrigation Rule Guidance
            </h4>
            <p className="text-sm text-white font-medium">
              {weather.rainProbabilityPercent >= 60 || weather.precipitationMm > 1.0
                ? "🌧️ High rain chance detected. SKIP irrigation today to avoid waterlogging."
                : weather.temperatureC >= 35 && weather.humidity < 45
                ? "☀️ Hot & dry atmosphere. Water every 1-2 days during early morning."
                : "🌱 Moderate conditions. Maintain standard irrigation every 3 days."}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
};
