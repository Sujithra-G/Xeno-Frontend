import React from "react";
import { 
  Users, 
  ShoppingBag, 
  DollarSign, 
  TrendingUp, 
  MessageSquare, 
  Percent, 
  Zap, 
  Clock, 
  Smartphone,
  CheckCircle2
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie,
  Legend
} from "recharts";
import { DashboardStats, CampaignChannel } from "../types.ts";

interface DashboardProps {
  stats: DashboardStats | null;
  loading: boolean;
  onRefresh: () => void;
}

export default function Dashboard({ stats, loading, onRefresh }: DashboardProps) {
  if (loading || !stats) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
        <p className="text-sm font-medium text-zinc-400 font-display animate-pulse">Assembling intelligence telemetry...</p>
      </div>
    );
  }

  // Prep Loyalty data for Recharts Pie
  const clientTiers = [
    { name: "Bronze", value: stats.customersByTier.bronze, spend: stats.spendByTier.bronze, color: "#ea580c" }, // copper/rust
    { name: "Silver", value: stats.customersByTier.silver, spend: stats.spendByTier.silver, color: "#94a3b8" }, // silver slate
    { name: "Gold", value: stats.customersByTier.gold, spend: stats.spendByTier.gold, color: "#fbbf24" }, // amber/gold
    { name: "Platinum", value: stats.customersByTier.platinum, spend: stats.spendByTier.platinum, color: "#6366f1" } // electric indigo
  ].filter(t => t.value > 0 || t.spend > 0);

  // Marketing Channel conversion comparison data
  const campChartData = stats.campaignPerformance.map(cp => ({
    name: cp.name.length > 20 ? cp.name.substring(0, 18) + "..." : cp.name,
    sent: cp.sent,
    clicked: cp.clicked,
    revenue: cp.revenue,
    rate: cp.conversionRate
  }));

  return (
    <div className="space-y-6">
      {/* Top Banner Action */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-zinc-100 tracking-tight">Intelligence Dashboard</h1>
          <p className="text-sm text-zinc-500">Real-time shopper activities, MarTech campaign conversions, and ROI metrics in Bento structure.</p>
        </div>
        <button 
          onClick={onRefresh}
          className="px-4 py-2 text-xs font-semibold text-indigo-400 bg-indigo-950/30 hover:bg-indigo-900/40 rounded-xl transition-all flex items-center gap-2 cursor-pointer border border-indigo-500/20"
        >
          <Clock size={14} className="animate-spin duration-3000" />
          Refresh Live CRM Feeds
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Customers */}
        <div id="kpi-total-shoppers" className="bg-zinc-900 border border-zinc-800/80 p-5 rounded-3xl flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-zinc-700/80 transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Active Shoppers</span>
            <div className="text-3xl font-extrabold font-display text-zinc-100">{stats.totalCustomers}</div>
            <p className="text-[11px] font-medium text-emerald-500 flex items-center gap-1">
              <TrendingUp size={12} />
              <span>Full compliance reach</span>
            </p>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/10">
            <Users size={20} />
          </div>
        </div>

        {/* Total Orders */}
        <div id="kpi-total-purchases" className="bg-zinc-900 border border-zinc-800/80 p-5 rounded-3xl flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-zinc-700/80 transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Completed Sales</span>
            <div className="text-3xl font-extrabold font-display text-zinc-100">{stats.totalOrders}</div>
            <p className="text-[11px] text-zinc-500">Attribution attribution lifecycle</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/10">
            <ShoppingBag size={20} />
          </div>
        </div>

        {/* Total Revenue */}
        <div id="kpi-total-revenue" className="bg-zinc-900 border border-zinc-800/80 p-5 rounded-3xl flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-zinc-700/80 transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Total Retail Sales</span>
            <div className="text-3xl font-extrabold font-display text-zinc-100">${stats.totalRevenue.toLocaleString()}</div>
            <p className="text-[11px] text-zinc-500">Storewide consumer spend</p>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-450 text-amber-400 rounded-2xl border border-amber-500/10">
            <DollarSign size={20} />
          </div>
        </div>

        {/* Campaign-Attributed Spend */}
        <div id="kpi-campaign-revenue" className="bg-indigo-950/20 border border-indigo-550 border-indigo-505 border-indigo-500/20 p-5 rounded-3xl flex items-center justify-between shadow-[0_0_30px_rgba(79,70,229,0.1)] hover:border-indigo-500/30 transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Attributed ROI</span>
            <div className="text-3xl font-extrabold font-display text-indigo-305 text-indigo-300">${stats.totalCampaignSpendAttributed.toLocaleString()}</div>
            <p className="text-[11px] font-semibold text-indigo-400 flex items-center gap-1">
              <Percent size={12} />
              <span>{stats.totalRevenue > 0 ? ((stats.totalCampaignSpendAttributed / stats.totalRevenue) * 100).toFixed(1) : 0}% of overall spend</span>
            </p>
          </div>
          <div className="p-3 bg-indigo-500/20 text-indigo-300 rounded-2xl border border-indigo-500/30">
            <Zap size={20} />
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Line Chart over Time */}
        <div className="col-span-1 lg:col-span-2 bg-zinc-900 border border-zinc-800/80 p-6 rounded-3xl flex flex-col shadow-[0_4px_24px_rgba(0,0,0,0.3)] hover:border-zinc-700/80 transition-all">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-sm text-zinc-200 font-display uppercase tracking-wider">Revenue Growth Over Time</h3>
            <span className="px-2.5 py-1 text-[9px] uppercase font-bold text-zinc-500 bg-zinc-950 rounded-lg border border-zinc-800/60">Simulated Timeline</span>
          </div>
          <div className="h-64 sm:h-72 w-full text-zinc-400 text-xs">
            {stats.transactionsOverTime.length === 0 ? (
              <div className="flex items-center justify-center h-full text-zinc-500">Log shopping orders to populate trend lines</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.transactionsOverTime} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#52525b" tick={{ fill: "#a1a1aa", fontSize: 10 }} />
                  <YAxis stroke="#52525b" unit="$" tick={{ fill: "#a1a1aa", fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "12px", color: "#f4f4f5" }}
                    formatter={(value) => [`$${value}`, "Revenue"]} 
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right Column: Loyalty Tier Contribution */}
        <div className="bg-zinc-900 border border-zinc-800/80 p-6 rounded-3xl flex flex-col justify-between shadow-[0_4px_24px_rgba(0,0,0,0.3)] hover:border-zinc-700/80 transition-all">
          <div>
            <h3 className="font-semibold text-sm text-zinc-200 font-display uppercase tracking-wider mb-4">Loyalty Tier Cohorts</h3>
            <div className="h-44 flex items-center justify-center">
              {clientTiers.length === 0 ? (
                <p className="text-zinc-500 text-xs">No customer segments identified</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={clientTiers}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="spend"
                    >
                      {clientTiers.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#18181b", borderColor: "#27272a", borderRadius: "12px", color: "#f4f4f5" }}
                      formatter={(value) => [`$${parseFloat(value as string).toFixed(2)}`, "Cumulative Spend"]} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
          
          <div className="space-y-2.5 mt-4 pt-4 border-t border-zinc-800/60">
            {clientTiers.map((tier, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: tier.color }} />
                  <span className="capitalize font-semibold text-zinc-400">{tier.name} Tier</span>
                </div>
                <div className="text-zinc-300 font-medium">
                  {tier.value} shoppers · <span className="font-extrabold font-mono text-zinc-100">${Math.round(tier.spend)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Campaigns Insights Funnel Table */}
      <div className="bg-zinc-900 border border-zinc-800/80 rounded-3xl overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.3)] hover:border-zinc-700/80 transition-all">
        <div className="p-6 border-b border-zinc-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-zinc-950/20">
          <div>
            <h3 className="font-semibold text-sm text-zinc-200 font-display">Targeted Campaign Impact Metrics</h3>
            <p className="text-xs text-zinc-500">Breakdown of communication status, conversion attribution, and ROI metrics in dark table grid.</p>
          </div>
          <span className="text-[9px] font-bold text-zinc-405 text-zinc-400 flex items-center gap-1.5 uppercase bg-zinc-950 px-2.5 py-1.5 rounded-xl shadow-2xs border border-zinc-800">
            <CheckCircle2 size={12} className="text-emerald-500" />
            Live Receipts
          </span>
        </div>

        {stats.campaignPerformance.length === 0 ? (
          <div className="p-16 text-center text-zinc-500 text-xs">
            No marketing campaigns evaluated. Use the "AI Campaign Generator" tab to dispatch a customized communication flow!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-950/40 text-zinc-450 text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-800 font-bold">
                  <th className="py-3.5 px-6">Campaign Name</th>
                  <th className="py-3.5 px-4">Channel</th>
                  <th className="py-3.5 px-4 text-center">Customers Reached</th>
                  <th className="py-3.5 px-4 text-center">Interactivity</th>
                  <th className="py-3.5 px-4 text-center">Conversion Ratio</th>
                  <th className="py-3.5 px-6 text-right">Attributed Sales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/85 text-zinc-300 font-semibold whitespace-nowrap">
                {stats.campaignPerformance.map((cp, idx) => {
                  const channelColors: Record<CampaignChannel | string, string> = {
                    WhatsApp: "bg-emerald-950/40 text-emerald-400 border-emerald-900/60",
                    SMS: "bg-blue-950/40 text-blue-400 border-blue-900/60",
                    Email: "bg-indigo-950/40 text-indigo-400 border-indigo-900/60",
                    RCS: "bg-purple-950/40 text-purple-400 border-purple-900/60"
                  };
                  return (
                    <tr key={idx} className="hover:bg-zinc-800/20 transition-colors">
                      <td className="py-4 px-6">
                        <div>
                          <span className="font-semibold text-zinc-100 text-sm">{cp.name}</span>
                          <p className="text-[10px] text-zinc-500 mt-1">Campaign ID: {cp.campaignId}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border uppercase ${channelColors[cp.channel] || "bg-zinc-950 text-zinc-500"}`}>
                          {cp.channel}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center text-zinc-300 font-medium">{cp.sent} shoppers</td>
                      <td className="py-4 px-4 text-center text-zinc-300 font-medium">
                        {cp.clicked} clicks
                        <span className="text-zinc-500 font-medium text-[10px] block mt-0.5">
                          ({cp.sent > 0 ? Math.round((cp.clicked / cp.sent) * 100) : 0}% CTR)
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                          <span className="font-bold text-zinc-100 font-mono">{cp.conversionRate}%</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right text-zinc-100 font-extrabold text-sm font-mono">
                        ${cp.revenue ? cp.revenue.toLocaleString() : "0.00"}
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
  );
}
