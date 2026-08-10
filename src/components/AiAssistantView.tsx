import React, { useState } from "react";
import { Bot, Send, Sparkles, Sprout, AlertCircle, RefreshCw, User } from "lucide-react";

interface AiAssistantViewProps {
  initialCropContext?: string;
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({ initialCropContext }) => {
  const [messages, setMessages] = useState<Array<{ role: "user" | "ai"; text: string }>>([
    {
      role: "ai",
      text: initialCropContext
        ? `Hello! I am your AI Agricultural Assistant. I see you are inquiring about ${initialCropContext}. How can I assist you with pest treatment, soil organic amendments, or intercropping tips?`
        : "Hello! I am your AI Agricultural Extension Assistant. Ask me any question regarding organic farming, crop protection, liquid fertilizers, or soil care!",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sampleQuestions = [
    "How do I prepare Panchagavya or Jeevamrut organic fertilizer at home?",
    "What are the best companion intercrops for Cotton to prevent bollworms?",
    "How can I improve soil water retention in sandy soils naturally?",
    "What are early signs of yellowing leaf nitrogen deficiency?",
  ];

  const handleSend = async (questionText?: string) => {
    const textToSend = questionText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg = { role: "user" as const, text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    if (!questionText) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: textToSend, context: initialCropContext }),
      });

      const data = await res.json();
      if (data.reply) {
        setMessages((prev) => [...prev, { role: "ai", text: data.reply }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "ai", text: "Sorry, I couldn't process that. Please rely on the rule recommendations." },
        ]);
      }
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Network error connecting to AI Assistant." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-2">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-100 rounded-xl text-emerald-800">
            <Bot className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              AI Agricultural Extension Agent
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                Gemini 3.6 Flash
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              Ask customized questions about farming practices, bio-pesticides, and soil health.
            </p>
          </div>
        </div>
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2">
        {sampleQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 px-3 py-1.5 rounded-xl transition text-left"
          >
            💡 {q}
          </button>
        ))}
      </div>

      {/* Chat Messages Window */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm min-h-[350px] max-h-[500px] overflow-y-auto space-y-4 flex flex-col justify-between">
        <div className="space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex items-start space-x-3 ${
                m.role === "user" ? "flex-row-reverse space-x-reverse" : ""
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  m.role === "user"
                    ? "bg-slate-800 text-white"
                    : "bg-emerald-700 text-white"
                }`}
              >
                {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div
                className={`p-4 rounded-2xl text-xs sm:text-sm max-w-2xl leading-relaxed ${
                  m.role === "user"
                    ? "bg-slate-800 text-white rounded-tr-none"
                    : "bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none whitespace-pre-wrap"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center space-x-2 text-xs text-emerald-700 p-3 bg-emerald-50 rounded-xl max-w-xs">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>AI Extension Agent is typing recommendations...</span>
            </div>
          )}
        </div>
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AI about farming, pests, or liquid manure..."
          className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 transition shadow-sm"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-3 rounded-xl font-bold text-sm transition shadow-md flex items-center gap-1.5 disabled:opacity-50"
        >
          <span>Send</span>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
