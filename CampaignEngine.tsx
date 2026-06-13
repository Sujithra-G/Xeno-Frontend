import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Send, 
  Layers, 
  Check, 
  Smartphone, 
  MessageSquare, 
  Mail, 
  Compass, 
  ListRestart,
  Zap,
  CheckCircle,
  FileEdit,
  Info
} from "lucide-react";
import { SegmentCriteria, CampaignChannel, Campaign } from "../types.js";

interface CampaignEngineProps {
  linkedCriteria: SegmentCriteria | null;
  linkedSegmentName: string;
  onClearLinkedSegment: () => void;
  onCampaignSent: () => void;
  onNavigateToHub: () => void;
  campaigns: Campaign[];
}

export default function CampaignEngine({ 
  linkedCriteria, 
  linkedSegmentName, 
  onClearLinkedSegment, 
  onCampaignSent,
  onNavigateToHub,
  campaigns
}: CampaignEngineProps) {
  
  // Wizards configurations
  const [promoDetails, setPromoDetails] = useState("");
  const [channel, setChannel] = useState<CampaignChannel>("WhatsApp");
  const [loading, setLoading] = useState(false);
  const [dispatching, setDispatching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generated results
  const [campaignName, setCampaignName] = useState("");
  const [campaignDesc, setCampaignDesc] = useState("");
  const [templateText, setTemplateText] = useState("");
  const [isGenerated, setIsGenerated] = useState(false);
  
  interface FormCriteria {
    minSpend: number;
    loyaltyTiers: string[];
    preferredCategories: string[];
  }

  // Fallback direct filters override
  const [customFilters, setCustomFilters] = useState<FormCriteria>({
    minSpend: 0,
    loyaltyTiers: [],
    preferredCategories: []
  });

  // Pre-load linked criteria from AI Segment tab
  useEffect(() => {
    if (linkedCriteria) {
      setPromoDetails(`Exclusive campaign targeting audience segment: "${linkedSegmentName}". Offer a unique coupon code.`);
    }
  }, [linkedCriteria]);

  const handleGenerateCopy = async () => {
    setLoading(true);
    setError(null);
    try {
      const summary = linkedCriteria 
        ? `NL filters targeting ${linkedSegmentName}` 
        : `All consumers spend ≥ $${customFilters.minSpend}, tiers=[${customFilters.loyaltyTiers.join(",")}], categories=[${customFilters.preferredCategories.join(",")}]`;

      const res = await fetch("/api/ai/generate-campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          segmentSummary: summary,
          channel,
          promotionDetails: promoDetails || "Discount loyalty rewards offer code."
        })
      });

      if (!res.ok) {
        throw new Error("AI Copywriting generation failed. Ensure promotional context details are supplied.");
      }

      const copyData = await res.json();
      setCampaignName(copyData.name || "Special Shopper Offer Campaign");
      setCampaignDesc(copyData.description || "Compelling Copy template");
      setTemplateText(copyData.templateText || "");
      setIsGenerated(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendCampaign = async () => {
    setDispatching(true);
    setError(null);
    try {
      const criteriaToSend = linkedCriteria || {
        minSpend: customFilters.minSpend || undefined,
        loyaltyTiers: customFilters.loyaltyTiers.length > 0 ? customFilters.loyaltyTiers as any[] : undefined,
        preferredCategories: customFilters.preferredCategories.length > 0 ? customFilters.preferredCategories : undefined,
      };

      // 1. Create campaign draft record in CRM server
      const draftRes = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: campaignName,
          description: campaignDesc,
          channel,
          templateText,
          targetSegmentCriteria: criteriaToSend
        })
      });

      if (!draftRes.ok) {
        const errorData = await draftRes.json();
        throw new Error(errorData.error || "Failed draft generation step");
      }

      const campObj = await draftRes.json();

      // 2. Perform Outbound Dispatches
      const dispatchRes = await fetch(`/api/campaigns/${campObj.id}/send`, {
        method: "POST"
      });

      if (!dispatchRes.ok) {
        const errData = await dispatchRes.json();
        throw new Error(errData.error || "Audience empty or sending process interrupted");
      }

      // 3. Clear wizard states on success
      setIsGenerated(false);
      setPromoDetails("");
      onClearLinkedSegment();
      onCampaignSent(); // notify parent component to refresh campaigns and stats
      
      // Navigate to simulated hub
      onNavigateToHub();

    } catch (err: any) {
      setError(err.message);
    } finally {
      setDispatching(false);
    }
  };

  const toggleTierFilter = (t: string) => {
    setCustomFilters(prev => {
      const current = [...prev.loyaltyTiers];
      const index = current.indexOf(t);
      if (index === -1) current.push(t);
      else current.splice(index, 1);
      return { ...prev, loyaltyTiers: current };
    });
  };

  const toggleCategoryFilter = (cat: string) => {
    setCustomFilters(prev => {
      const current = [...prev.preferredCategories];
      const index = current.indexOf(cat);
      if (index === -1) current.push(cat);
      else current.splice(index, 1);
      return { ...prev, preferredCategories: current };
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* Left Columns: Parameters Configuration */}
      <div className="bg-zinc-900 p-5 rounded-3xl border border-zinc-800/80 lg:col-span-1 space-y-5 h-fit text-xs text-zinc-350 shadow-[0_4px_24px_rgba(0,0,0,0.3)]">
        <div>
          <h2 className="font-bold text-base text-zinc-100 font-display flex items-center gap-2">
            <Zap size={18} className="text-amber-500 fill-amber-500" />
            AI Campaign Creator
          </h2>
          <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">Configure your outbound channels, write branding brief guidelines, and trigger AI copywriting.</p>
        </div>

        {/* Selected Audiences Info */}
        <div className="space-y-3">
          <div className="space-y-1">
            <span className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px] flex items-center gap-1.5">
              <Layers size={13} className="text-indigo-400" />
              Campaign Audience Target
            </span>
            {linkedCriteria ? (
              <div className="p-3 bg-indigo-950/20 border border-indigo-900/40 rounded-xl space-y-1.5">
                <div className="font-bold text-indigo-400 flex justify-between items-center text-[10px]">
                  <span>AI Generated Segment</span>
                  <button 
                    onClick={onClearLinkedSegment}
                    className="text-indigo-450 text-indigo-400 hover:text-indigo-300 font-bold uppercase hover:underline text-[9px] p-0.5 cursor-pointer"
                  >
                    Use Custom Filters
                  </button>
                </div>
                <p className="text-zinc-300 italic font-medium leading-relaxed">"{linkedSegmentName}"</p>
              </div>
            ) : (
              <div className="p-3.5 border border-zinc-800 rounded-xl space-y-3 bg-zinc-950/40">
                <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest leading-none">Manual Fast Filters</div>
                
                {/* Total spending input filter */}
                <div className="space-y-1 bg-zinc-900 p-2 rounded-lg border border-zinc-800/50">
                  <span className="block font-semibold text-zinc-500 uppercase tracking-wider text-[8px]">Min Total Spend ($ USD)</span>
                  <input
                    type="number"
                    min="0"
                    value={customFilters.minSpend}
                    onChange={(e) => setCustomFilters(prev => ({ ...prev, minSpend: Number(e.target.value) }))}
                    className="w-full bg-transparent border-none p-0 focus:ring-0 font-bold text-zinc-200 font-mono text-sm focus:outline-none"
                  />
                </div>

                {/* Tiers checker */}
                <div className="space-y-1.5">
                  <span className="block font-semibold text-zinc-500 uppercase tracking-wider text-[8px]">Target Loyalty Levels</span>
                  <div className="flex flex-wrap gap-1.5">
                    {["platinum", "gold", "silver", "bronze"].map((tier, idx) => {
                      const isChecked = customFilters.loyaltyTiers.includes(tier);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => toggleTierFilter(tier)}
                          className={`px-2 py-1 rounded-md border text-[9px] uppercase font-bold transition-all cursor-pointer ${isChecked ? "bg-indigo-600 text-white border-indigo-500 shadow-[0_4px_12px_rgba(79,70,229,0.25)]" : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:bg-zinc-800 hover:text-zinc-200"}`}
                        >
                          {tier}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Category chooser */}
                <div className="space-y-1.5">
                  <span className="block font-semibold text-zinc-500 uppercase tracking-wider text-[8px]">Shopping Category Interest</span>
                  <div className="flex flex-wrap gap-1.5">
                    {["Fashion", "Coffee", "Beauty", "Electronics"].map((cat, idx) => {
                      const isChecked = customFilters.preferredCategories.includes(cat);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => toggleCategoryFilter(cat)}
                          className={`px-2 py-1 rounded-md border text-[9px] font-bold transition-all cursor-pointer ${isChecked ? "bg-indigo-600 text-white border-indigo-500 shadow-[0_4px_12px_rgba(79,70,229,0.25)]" : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:bg-zinc-800 hover:text-zinc-200"}`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* Outbound Messaging Choice */}
          <div className="space-y-1.5">
            <span className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px]">Select Messaging Channel</span>
            <div className="grid grid-cols-2 gap-2">
              
              <button
                type="button"
                onClick={() => setChannel("WhatsApp")}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all text-[11px] cursor-pointer ${channel === "WhatsApp" ? "bg-emerald-950/45 text-emerald-405 text-emerald-400 border-emerald-805 border-emerald-800/80 font-bold" : "bg-zinc-950/40 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-300"}`}
              >
                <MessageSquare size={13} />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => setChannel("SMS")}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all text-[11px] cursor-pointer ${channel === "SMS" ? "bg-blue-950/45 text-blue-400 border-blue-900/80 font-bold" : "bg-zinc-950/40 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-300"}`}
              >
                <Smartphone size={13} />
                <span>SMS</span>
              </button>

              <button
                type="button"
                onClick={() => setChannel("Email")}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all text-[11px] cursor-pointer ${channel === "Email" ? "bg-indigo-950/45 text-indigo-400 border-indigo-900/80 font-bold" : "bg-zinc-950/40 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-300"}`}
              >
                <Mail size={13} />
                <span>Email</span>
              </button>

              <button
                type="button"
                onClick={() => setChannel("RCS")}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all text-[11px] cursor-pointer ${channel === "RCS" ? "bg-purple-950/45 text-purple-400 border-purple-900/80 font-bold" : "bg-zinc-950/40 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-300"}`}
              >
                <Compass size={13} />
                <span>VIP RCS</span>
              </button>

            </div>
          </div>

          {/* Promotional brief guideline details */}
          <div className="space-y-1.5 pt-1">
            <span className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px]">Branding Promotion Briefing</span>
            <textarea
              value={promoDetails}
              onChange={(e) => setPromoDetails(e.target.value)}
              placeholder="e.g. Ingest a 20% discount coupon code 'SUMMER20' on lightweight cotton dresses, valid until this Friday."
              rows={3}
              className="w-full px-3 py-2 border border-zinc-800 rounded-xl bg-zinc-950/85 focus:outline-none focus:border-indigo-500 leading-relaxed text-zinc-100 placeholder:text-zinc-500"
            />
          </div>

          <button
            onClick={handleGenerateCopy}
            disabled={loading || !promoDetails.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl transition-all shadow-[0_4px_12px_rgba(79,70,229,0.25)] cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Drafting copy copies...</span>
              </>
            ) : (
              <>
                <Sparkles size={14} />
                <span>Write Copy with Gemini</span>
              </>
            )}
          </button>

        </div>

      </div>

      {/* Right Column: Review Generated template copy */}
      <div className="lg:col-span-2 space-y-6">
        
        {error && (
          <div className="p-4 bg-red-500/10 text-red-400 border border-red-500/25 rounded-xl text-xs font-semibold flex items-start gap-2.5">
            <Info size={16} className="text-red-500 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {!isGenerated ? (
          <div className="bg-zinc-900 p-12 text-center rounded-3xl border border-zinc-800 flex flex-col items-center justify-center space-y-4 h-full min-h-[350px] shadow-[0_4px_24px_rgba(0,0,0,0.3)] hover:border-zinc-700/80 transition-all">
            <div className="p-4 bg-amber-500/10 text-amber-400 rounded-2xl border border-amber-500/15">
              <Compass size={28} className="animate-pulse" />
            </div>
            <h3 className="font-bold text-zinc-150 text-zinc-200 font-display">Targeting Canvas Ready</h3>
            <p className="text-xs text-zinc-550 text-zinc-500 max-w-sm leading-relaxed">
              Ingest targeting parameters and channel streams to review a fully optimized, personalized campaign copy draft here.
            </p>
          </div>
        ) : (
          <div className="bg-zinc-900 p-6 rounded-3xl border border-zinc-805 border-zinc-800/85 space-y-5 shadow-[0_4px_24px_rgba(0,0,0,0.3)]">
            
            {/* Header copy */}
            <div className="space-y-1.5 pb-3 border-b border-zinc-800">
              <span className="text-[10px] uppercase font-bold text-indigo-400 bg-indigo-950/40 px-2.5 py-1 border border-indigo-900/60 rounded-md w-fit block">
                Outbound Message Preview
              </span>
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3 pt-1">
                <input
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  className="w-full text-lg font-bold font-display text-zinc-100 border-b border-dashed border-zinc-800 py-1 focus:outline-none focus:border-indigo-500 placeholder:text-zinc-500 bg-transparent"
                  placeholder="Campaign Title"
                />
              </div>
              <p className="text-xs text-zinc-400 italic">"{campaignDesc}"</p>
            </div>

            {/* Template text area editor */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-zinc-500">
                <span className="font-bold tracking-wider uppercase text-[8px]">Interactive Copy Editor</span>
                <span className="flex items-center gap-1">
                  <FileEdit size={11} />
                  Placeholders allowed: <code className="font-bold text-zinc-350 bg-zinc-950 font-mono px-1 py-0.5 border border-zinc-850 rounded">{"{{name}}"}</code>
                </span>
              </div>
              <textarea
                value={templateText}
                onChange={(e) => setTemplateText(e.target.value)}
                rows={6}
                className="w-full p-4 border border-zinc-800 bg-zinc-950/85 rounded-xl text-xs font-semibold font-mono text-zinc-200 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-505/20 focus:border-indigo-500"
              />
            </div>

            {/* Simulated Delivery Explanation */}
            <div className="p-3 bg-amber-950/20 border border-amber-900/50 rounded-xl text-[11px] text-amber-350 leading-relaxed flex gap-2">
              <Info size={14} className="shrink-0 text-amber-500 mt-0.5" />
              <div>
                <span className="font-bold">Asynchronous Delivery Loop:</span> Clicking the broadcast action triggers instant recipient dispatches. Individual logs will stream to the simulated hub. Outcomes and callbacks (delivered, opened, clicked, conversions, revenue) will be simulated at staggered time lapses automatically.
              </div>
            </div>

            {/* Dispatch Action call button */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setIsGenerated(false)}
                className="px-4 py-2 border border-zinc-800 rounded-xl hover:bg-zinc-805 bg-zinc-950 hover:text-zinc-200 transition-colors text-xs text-zinc-400 font-semibold cursor-pointer"
              >
                Reset Draft
              </button>
              <button
                onClick={handleSendCampaign}
                disabled={dispatching || !templateText}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-55 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_4px_12px_rgba(79,70,229,0.25)]"
              >
                {dispatching ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Executing outbound broadcast...</span>
                  </>
                ) : (
                  <>
                    <Send size={13} />
                    <span>Outbound Dispatch Broadcast! 🚀</span>
                  </>
                )}
              </button>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
