import React from "react";
import { Sprout, CloudSun, Bug, History, Code2, Bot, BookmarkCheck } from "lucide-react";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  savedCount: number;
  hasLastReport: boolean;
  onLoadLastReport: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  savedCount,
  hasLastReport,
  onLoadLastReport,
}) => {
  const navItems = [
    { id: "advisor", label: "Crop Advisor", icon: Sprout },
    { id: "weather", label: "Live Weather", icon: CloudSun },
    { id: "pests", label: "Pest Manual", icon: Bug },
    { id: "history", label: "Saved Memory", icon: History, badge: savedCount },
    { id: "visualizer", label: "Rule Visualizer", icon: Code2 },
    { id: "ai", label: "AI Extension Agent", icon: Bot },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between py-3.5 gap-3">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab("advisor")}>
            <div className="w-9 h-9 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold shadow-xs">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                CropAdvisor AI
                <span className="text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200 tracking-wider">
                  Rule Engine
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Regional Analysis Tool • Rule-Based Agriculture & Weather Extension
              </p>
            </div>
          </div>

          {/* Action Quick Links */}
          <div className="flex items-center space-x-2">
            {hasLastReport && (
              <button
                onClick={onLoadLastReport}
                className="flex items-center space-x-1.5 text-xs bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-md transition shadow-xs font-semibold"
                title="Load last saved recommendation from local memory"
              >
                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Last Report</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center space-x-1 overflow-x-auto no-scrollbar py-1 border-t border-slate-100">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200/60 shadow-xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-emerald-600" : "text-slate-400"}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

