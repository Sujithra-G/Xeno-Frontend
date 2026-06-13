import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  Send, 
  MessageSquare, 
  X, 
  TrendingUp, 
  MessageCircle,
  HelpCircle
} from "lucide-react";

interface ChatMessage {
  sender: "user" | "copilot";
  text: string;
}

interface CopilotChatProps {
  isOpen: boolean;
  onClose: () => void;
}

const SAMPLE_QUESTIONS = [
  "How many loyalty tier members do we have in the CRM?",
  "What's a high-impact RCS copywriting strategy for fashion items?",
  "Explain the delivery callback order attribution mechanism.",
];

export default function CopilotChat({ isOpen, onClose }: CopilotChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      sender: "copilot", 
      text: "Hello! I am your AI CRM Copilot. I have analyzed our live shoppers database, active campaigns, and callback logs. Ask me anything about targeting, drafting copy, or tracking orders." 
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || sending) return;

    // Append user input
    setMessages(prev => [...prev, { sender: "user", text: textToSend }]);
    setInputVal("");
    setSending(true);

    try {
      const res = await fetch("/api/ai/copilot-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend })
      });

      if (!res.ok) {
        throw new Error("Chat request failed. Verify server access.");
      }

      const data = await res.json();
      setMessages(prev => [...prev, { sender: "copilot", text: data.reply || "I am processing that request. Please try again." }]);

    } catch (err: any) {
      setMessages(prev => [...prev, { sender: "copilot", text: `I apologize, there was a system communications interruption: ${err.message}` }]);
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-zinc-950 border-l border-zinc-800/80 shadow-2xl z-40 flex flex-col justify-between font-sans text-xs text-zinc-300">
      
      {/* Sidebar header */}
      <div className="p-4 border-b border-zinc-805 border-zinc-800/80 flex justify-between items-center bg-zinc-900/60">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Sparkles size={14} className="animate-spin" />
          </div>
          <div>
            <span className="font-bold text-zinc-100 text-sm block">Xeno AI Copilot</span>
            <span className="text-[10px] text-emerald-400 block flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping" />
              Connected · Live Grounding
            </span>
          </div>
        </div>
        
        <button 
          onClick={onClose}
          className="text-zinc-500 hover:text-zinc-300 p-1 rounded-md hover:bg-zinc-800 cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      {/* Suggestion list overlay or scrolls views */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col bg-zinc-900/20">
        {messages.map((m, idx) => (
          <div 
            key={idx} 
            className={`max-w-[85%] p-3 rounded-2xl leading-relaxed text-[11px] ${
              m.sender === "user" 
                ? "bg-indigo-600 text-white self-end rounded-br-none" 
                : "bg-zinc-900 text-zinc-200 self-start rounded-bl-none border border-zinc-800/80"
            }`}
          >
            {m.text}
          </div>
        ))}
        {sending && (
          <div className="bg-zinc-950 text-zinc-500 self-start p-3 rounded-2xl rounded-bl-none max-w-[85%] border border-zinc-805 border-zinc-800/45 italic flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-650 bg-zinc-600 animate-bounce" />
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-650 bg-zinc-600 animate-bounce [animation-delay:0.2s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-650 bg-zinc-600 animate-bounce [animation-delay:0.4s]" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested prompts panel */}
      {messages.length < 3 && (
        <div className="p-3 bg-zinc-900/40 border-t border-zinc-855 border-zinc-800/50 space-y-2">
          <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block flex items-center gap-1">
            <HelpCircle size={10} />
            Quick Grounded Inquiries
          </span>
          <div className="space-y-1.5">
            {SAMPLE_QUESTIONS.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSendMessage(q)}
                className="w-full text-left p-2 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-805 border-zinc-800/60 hover:border-indigo-500 rounded-lg text-[10px] font-medium text-zinc-350 hover:text-zinc-100 transition-colors cursor-pointer block truncate"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search Input Box panel */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputVal);
        }}
        className="p-4 border-t border-zinc-855 border-zinc-800/50 bg-zinc-900/40 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Ask CRM analyst..."
          className="flex-1 px-3 py-2 border border-zinc-800 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-xs bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
        />
        <button
          type="submit"
          disabled={!inputVal.trim() || sending}
          className="p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <Send size={14} />
        </button>
      </form>

    </div>
  );
}
