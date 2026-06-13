import React, { useState } from "react";
import { 
  Sparkles, 
  ArrowRight, 
  Check, 
  MapPin, 
  Users, 
  Layers, 
  Tag, 
  Coins,
  ChevronRight,
  AlertCircle
} from "lucide-react";
import { SegmentCriteria, Customer } from "../types.js";

interface SegmentCreatorProps {
  onSegmentSelect: (criteria: SegmentCriteria, segmentName: string) => void;
  onNavigateToCampaign: () => void;
}

const PRESET_PROMPTS = [
  {
    title: "High Spenders 💎",
    text: "Show me Gold or Platinum shoppers who have spent more than $300 across all orders."
  },
  {
    title: "Seattle Coffee Addicts ☕",
    text: "Find customers living in Seattle whose preferred shopping segment is Coffee."
  },
  {
    title: "East Coast Fashion/Beauty 💅",
    text: "Find fashion group and beauty shoppers living in New York or Boston."
  },
  {
    title: "Young Millennial Audience 📱",
    text: "Shoppers who are between 21 and 30 years old who prefer Fashion or Electronics."
  }
];

export default function SegmentCreator({ onSegmentSelect, onNavigateToCampaign }: SegmentCreatorProps) {
  const [promptInput, setPromptInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Results
  const [extractedCriteria, setExtractedCriteria] = useState<SegmentCriteria | null>(null);
  const [matchedCount, setMatchedCount] = useState<number | null>(null);
  const [matchedShoppers, setMatchedShoppers] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleAISegment = async (promptTextToUse: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/segment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptTextToUse })
      });

      if (!res.ok) {
        throw new Error("AI Segmenting request failed, try again with specific categories or spend thresholds");
      }

      const data = await res.json();
      if (data.success) {
        setExtractedCriteria(data.criteria);
        setMatchedCount(data.matchedCount);
        setMatchedShoppers(data.matchedCustomers);
        setHasSearched(true);
      } else {
        throw new Error(data.error || "Failed parsing criteria filters");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkToCampaign = () => {
    if (!extractedCriteria) return;
    const desc = promptInput || "NL Segment query targeting shopper clusters";
    onSegmentSelect(extractedCriteria, desc);
    onNavigateToCampaign();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left Input: NL Ingester */}
      <div className="bg-zinc-900 p-5 rounded-3xl border border-zinc-800/80 lg:col-span-1 space-y-5 h-fit shadow-[0_4px_24px_rgba(0,0,0,0.3)] hover:border-zinc-700/60 transition-all">
        <div>
          <h2 className="font-bold text-base text-zinc-100 font-display flex items-center gap-2">
            <Sparkles size={18} className="text-indigo-400 animate-pulse" />
            AI Audience Segmenter
          </h2>
          <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
            State your targeting criteria in plain human words. Gemini parses demographic and spend attributes into structured database queries.
          </p>
        </div>

        {/* Input Text Box */}
        <div className="space-y-3">
          <textarea
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Type target criteria: e.g. Find Platinum shoppers who have spent over $400 and live in San Francisco."
            rows={4}
            className="w-full text-xs font-medium border border-zinc-800 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-zinc-950/85 leading-relaxed text-zinc-100 placeholder:text-zinc-500"
          />

          <button
            onClick={() => handleAISegment(promptInput)}
            disabled={loading || !promptInput.trim()}
            className="w-full py-2.5 px-4 bg-indigo-600 text-white font-semibold text-xs rounded-xl hover:bg-indigo-500 transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_12px_rgba(79,70,229,0.25)]"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Slicing database clusters...</span>
              </>
            ) : (
              <>
                <Sparkles size={14} />
                <span>Compile Segment Criteria</span>
              </>
            )}
          </button>
        </div>

        {/* Quick presets */}
        <div className="space-y-2 pt-4 border-t border-zinc-805 border-zinc-800">
          <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">Example Suggestions</span>
          <div className="space-y-2">
            {PRESET_PROMPTS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setPromptInput(preset.text);
                  handleAISegment(preset.text);
                }}
                className="w-full text-left p-2.5 rounded-xl border border-zinc-800/80 hover:border-indigo-500/40 bg-zinc-950/40 hover:bg-zinc-900/30 transition-all text-[11px] font-medium text-zinc-300 block space-y-1 cursor-pointer"
              >
                <div className="font-bold text-zinc-200 flex items-center justify-between">
                  <span>{preset.title}</span>
                  <ChevronRight size={12} className="text-zinc-500" />
                </div>
                <p className="text-zinc-500 font-normal truncate leading-relaxed">{preset.text}</p>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Right Output: Match statistics & action trigger */}
      <div className="lg:col-span-2 space-y-6">
        
        {error && (
          <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/25 text-xs font-semibold flex items-start gap-2.5">
            <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {!hasSearched ? (
          <div className="bg-zinc-900 p-12 text-center rounded-3xl border border-zinc-800 flex flex-col items-center justify-center space-y-4 h-full min-h-[350px] shadow-[0_4px_24px_rgba(0,0,0,0.3)] hover:border-zinc-700/80 transition-all">
            <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/15">
              <Sparkles size={28} className="animate-pulse" />
            </div>
            <h3 className="font-bold text-zinc-150 text-zinc-200 font-display">Segment Model Acknowledged</h3>
            <p className="text-xs text-zinc-505 text-zinc-550 text-zinc-500 max-w-sm leading-relaxed">
              Use the compiler prompt panel on the left or test presets to extract instant targeting rules and audit matching results.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Structured Criteria Box */}
            <div className="bg-zinc-900 p-5 rounded-3xl border border-zinc-800 space-y-4 shadow-[0_4px_24px_rgba(0,0,0,0.3)]">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-1 px-2.5 bg-emerald-950/40 text-emerald-400 border border-emerald-900/60 text-[10px] font-bold rounded-lg flex items-center gap-1 uppercase">
                    <Check size={12} />
                    Gemini Compliant Query
                  </div>
                  <span className="text-xs text-zinc-500 font-medium">Total matched count: <span className="font-bold text-zinc-200">{matchedCount} shoppers</span></span>
                </div>
                
                <button
                  onClick={handleLinkToCampaign}
                  disabled={matchedShoppers.length === 0}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_4px_12px_rgba(16,185,129,0.25)] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Design Targeted Campaign</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Pretty Filter Chips */}
              <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/65 space-y-3">
                <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Extracted Database Filter Rules</div>
                <div className="flex flex-wrap gap-2">
                  
                  {extractedCriteria?.minSpend && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-semibold text-zinc-350 text-zinc-300">
                      <Coins size={12} className="text-indigo-400" />
                      Spend ≥ ${extractedCriteria.minSpend}
                    </span>
                  )}

                  {extractedCriteria?.loyaltyTiers && extractedCriteria.loyaltyTiers.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-semibold text-zinc-300">
                      <Layers size={12} className="text-amber-400" />
                      Tiers: {extractedCriteria.loyaltyTiers.join(", ")}
                    </span>
                  )}

                  {extractedCriteria?.preferredCategories && extractedCriteria.preferredCategories.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-semibold text-zinc-300">
                      <Tag size={12} className="text-emerald-400" />
                      Categories: {extractedCriteria.preferredCategories.join(", ")}
                    </span>
                  )}

                  {extractedCriteria?.cities && extractedCriteria.cities.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-semibold text-zinc-300">
                      <MapPin size={12} className="text-rose-400" />
                      Cities: {extractedCriteria.cities.join(", ")}
                    </span>
                  )}

                  {extractedCriteria?.minAge && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-semibold text-zinc-305 text-zinc-300 font-mono text-[11px]">
                      Age ≥ {extractedCriteria.minAge}
                    </span>
                  )}

                  {extractedCriteria?.maxAge && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-semibold text-zinc-305 text-zinc-300 font-mono text-[11px]">
                      Age ≤ {extractedCriteria.maxAge}
                    </span>
                  )}

                  {!extractedCriteria?.minSpend && 
                   (!extractedCriteria?.loyaltyTiers || extractedCriteria.loyaltyTiers.length === 0) &&
                   (!extractedCriteria?.preferredCategories || extractedCriteria.preferredCategories.length === 0) &&
                   (!extractedCriteria?.cities || extractedCriteria.cities.length === 0) && (
                     <span className="text-zinc-500 font-normal">All Customers (Unfiltered Global Reach)</span>
                   )}

                </div>
              </div>
            </div>

            {/* Matched Shoppers List */}
            <div className="bg-zinc-900 rounded-3xl border border-zinc-800/80 overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.3)]">
              <div className="p-4 border-b border-zinc-800/85 bg-zinc-950/20 flex items-center justify-between">
                <span className="font-bold text-sm text-zinc-200 font-display">Auditable Candidate Cohort</span>
                <span className="text-[10px] font-bold text-zinc-400 bg-zinc-950 border border-zinc-800 rounded-md px-2.5 py-1">{matchedShoppers.length} Records</span>
              </div>

              {matchedShoppers.length === 0 ? (
                <p className="p-8 text-center text-zinc-500 text-xs">No active customers in database match all specifications. Adjust spend or category criteria.</p>
              ) : (
                <div className="overflow-x-auto max-h-72">
                  <table className="w-full text-left text-xs text-zinc-400 border-collapse">
                    <thead>
                      <tr className="bg-zinc-950/50 text-zinc-400 font-bold tracking-wider text-[9px] uppercase border-b border-zinc-800 whitespace-nowrap">
                        <th className="py-2.5 px-4">Name</th>
                        <th className="py-2.5 px-3">Loyalty Tier</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">City</th>
                        <th className="py-2.5 px-4 text-right">Spends</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60 font-semibold whitespace-nowrap text-zinc-300">
                      {matchedShoppers.map((sh, idx) => {
                        const tierColors: Record<string, string> = {
                          platinum: "bg-indigo-950/40 text-indigo-400 border border-indigo-900/65",
                          gold: "bg-amber-950/40 text-amber-400 border border-amber-900/65",
                          silver: "bg-zinc-800 text-zinc-350 border border-zinc-700/65",
                          bronze: "bg-orange-950/40 text-orange-400 border border-orange-900/65"
                        };
                        return (
                          <tr key={idx} className="hover:bg-zinc-800/20 transition-all">
                            <td className="py-2 px-4">
                              <div>
                                <span className="font-semibold text-zinc-100 text-xs block">{sh.name}</span>
                                <span className="text-[10px] text-zinc-500 font-medium mt-0.5 block">{sh.email}</span>
                              </div>
                            </td>
                            <td className="py-2 px-3">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold border ${tierColors[sh.loyaltyTier] || "bg-zinc-950 text-zinc-500"}`}>
                                {sh.loyaltyTier}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-zinc-350 text-zinc-300 text-xs">
                              {sh.preferredCategory}
                            </td>
                            <td className="py-2 px-3 text-zinc-550 text-zinc-500">
                              {sh.city}
                            </td>
                            <td className="py-2 px-4 text-right text-zinc-100 font-bold font-mono">
                              ${sh.totalSpend.toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
      
    </div>
  );
}
