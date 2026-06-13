import React, { useState } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  ArrowUpDown, 
  UserPlus, 
  Tag, 
  MapPin, 
  DollarSign, 
  Percent,
  TrendingUp,
  X
} from "lucide-react";
import { Customer, LoyaltyTier, Order } from "../types.js";

interface CustomerMgmtProps {
  customers: Customer[];
  orders: Order[];
  onIngestCustomer: (cust: Omit<Customer, "id" | "createdAt" | "totalSpend" | "lastPurchaseDate">) => void;
  onLogOrder: (customerId: string, amount: number, itemsCount: number) => void;
  loading: boolean;
}

export default function CustomerMgmt({ customers, orders, onIngestCustomer, onLogOrder, loading }: CustomerMgmtProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("All");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  
  // Modal states
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");

  // Customer form state
  const [custName, setCustName] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custAge, setCustAge] = useState(30);
  const [custCity, setCustCity] = useState("Seattle");
  const [custTier, setCustTier] = useState<LoyaltyTier>("bronze");
  const [custCategory, setCustCategory] = useState("Fashion");

  // Order form state
  const [orderAmount, setOrderAmount] = useState<string>("85.00");
  const [orderItemsCount, setOrderItemsCount] = useState<number>(1);

  // Filters application
  const filteredCustomers = customers.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        c.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchTier = tierFilter === "All" || c.loyaltyTier === tierFilter.toLowerCase();
    const matchCat = categoryFilter === "All" || c.preferredCategory === categoryFilter;

    return matchSearch && matchTier && matchCat;
  });

  // Extract unique categories & cities for suggestions
  const categories = ["All", ...Array.from(new Set(customers.map(c => c.preferredCategory)))];

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custEmail) return;
    onIngestCustomer({
      name: custName,
      email: custEmail,
      phone: custPhone,
      age: Number(custAge),
      city: custCity,
      loyaltyTier: custTier,
      preferredCategory: custCategory
    });
    // Reset state & close
    setCustName("");
    setCustEmail("");
    setCustPhone("");
    setCustAge(30);
    setCustCity("Seattle");
    setCustTier("bronze");
    setCustCategory("Fashion");
    setIsCustomerModalOpen(false);
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || !orderAmount) return;
    onLogOrder(selectedCustomerId, parseFloat(orderAmount), orderItemsCount);
    // Reset & close
    setOrderAmount("85.00");
    setOrderItemsCount(1);
    setIsOrderModalOpen(false);
  };

  const getTierBadgeClass = (tier: LoyaltyTier) => {
    switch (tier) {
      case "platinum": return "bg-indigo-950/40 text-indigo-400 border-indigo-900/60";
      case "gold": return "bg-amber-950/40 text-amber-400 border-amber-900/60";
      case "silver": return "bg-zinc-800/50 text-zinc-300 border-zinc-700/60";
      case "bronze": return "bg-orange-950/40 text-orange-400 border-orange-900/60";
      default: return "bg-zinc-900 text-zinc-400 border-zinc-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters Layout */}
      <div className="bg-zinc-900 p-4 rounded-3xl border border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-[0_4px_24px_rgba(0,0,0,0.3)]">
        
        {/* Left Search */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search shopper name, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-zinc-800 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-505 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-zinc-500 bg-zinc-950/80 text-zinc-100"
          />
        </div>

        {/* Filters and Add Shopper Trigger */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Tier Filter */}
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-950/40 px-3 py-2 rounded-xl border border-zinc-800">
            <Filter size={14} className="text-zinc-500" />
            <select 
              value={tierFilter} 
              onChange={(e) => setTierFilter(e.target.value)}
              className="bg-transparent border-none p-0 pr-6 text-xs text-zinc-300 focus:ring-0 font-semibold capitalize cursor-pointer outline-none"
            >
              <option value="All">All Tiers</option>
              <option value="Platinum">Platinum</option>
              <option value="Gold">Gold</option>
              <option value="Silver">Silver</option>
              <option value="Bronze">Bronze</option>
            </select>
          </div>

          {/* Favorite Category filter */}
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-950/40 px-3 py-2 rounded-xl border border-zinc-800">
            <Tag size={14} className="text-zinc-500" />
            <select 
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent border-none p-0 pr-6 text-xs text-zinc-300 focus:ring-0 font-semibold cursor-pointer outline-none"
            >
              <option value="All">All Categories</option>
              {categories.filter(cat => cat !== "All").map((cat, i) => (
                <option key={i} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Action button to Add customer */}
          <button
            onClick={() => setIsCustomerModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(79,70,229,0.3)] ml-auto sm:ml-0"
          >
            <Plus size={16} />
            Ingest Shopper
          </button>
        </div>
      </div>

      {/* Shopper database list table */}
      <div className="bg-zinc-900 rounded-3xl border border-zinc-800/80 overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.3)] hover:border-zinc-700/85 transition-all">
        {loading ? (
          <div className="p-16 text-center text-zinc-500 animate-pulse text-xs font-medium">Assembling shopper profile data...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-20 text-center text-zinc-500 text-xs">
            No shopper metadata found matching search criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-950/40 text-zinc-450 text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-800/85 font-bold whitespace-nowrap">
                  <th className="py-4 px-6">Shopper Profile</th>
                  <th className="py-4 px-4">Loyalty Tier</th>
                  <th className="py-4 px-4">Demographics</th>
                  <th className="py-4 px-4">Fav. Category</th>
                  <th className="py-4 px-4 text-right">Total Spend</th>
                  <th className="py-4 px-4 text-center">Last Purchase</th>
                  <th className="py-4 px-6 text-right">Attribution Logging</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80 whitespace-nowrap text-zinc-300 font-semibold">
                {filteredCustomers.map((c, i) => (
                  <tr key={i} className="hover:bg-zinc-800/20 transition-colors">
                    
                    {/* Customer Core */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-505 bg-indigo-500/10 text-indigo-400 font-bold text-xs flex items-center justify-center border border-indigo-500/20 uppercase">
                          {c.name.substring(0,2)}
                        </div>
                        <div>
                          <span className="font-semibold text-zinc-100 text-sm block leading-tight">{c.name}</span>
                          <span className="text-[10px] text-zinc-500 mt-1 block font-medium">{c.email} · {c.phone || "No Phone"}</span>
                        </div>
                      </div>
                    </td>

                    {/* Loyalty badges */}
                    <td className="py-4 px-4">
                      <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold border ${getTierBadgeClass(c.loyaltyTier)}`}>
                        {c.loyaltyTier}
                      </span>
                    </td>

                    {/* Geography/Demographics */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                        <MapPin size={11} className="text-zinc-500" />
                        <span>{c.city} ({c.age} y/o)</span>
                      </div>
                    </td>

                    {/* Category tags */}
                    <td className="py-4 px-4">
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[10px] text-zinc-400 font-bold">
                        <Tag size={10} className="text-zinc-500" />
                        <span>{c.preferredCategory}</span>
                      </div>
                    </td>

                    {/* Accumulated Spends */}
                    <td className="py-4 px-4 text-right font-bold text-zinc-100 text-sm font-mono">
                      ${c.totalSpend.toFixed(2)}
                    </td>

                    {/* Last purchase date */}
                    <td className="py-4 px-4 text-center">
                      <span className="text-[11px] font-mono text-zinc-550 text-zinc-500">
                        {c.lastPurchaseDate || "Never purchased"}
                      </span>
                    </td>

                    {/* Log action and purchase orders simulation */}
                    <td className="py-4 px-6 text-right w-36">
                      <button
                        onClick={() => {
                          setSelectedCustomerId(c.id);
                          setIsOrderModalOpen(true);
                        }}
                        className="px-3 py-1.5 bg-emerald-950/40 text-emerald-400 border border-emerald-900/60 hover:bg-emerald-900/40 hover:text-emerald-300 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                      >
                        Log Order ($)
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 1. Modal: Ingest Customer Form */}
      {isCustomerModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-zinc-950 rounded-3xl max-w-md w-full shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-zinc-800/80 overflow-hidden text-xs text-zinc-300">
            <div className="p-5 border-b border-zinc-800 flex justify-between items-center bg-zinc-900">
              <h3 className="font-bold text-sm text-zinc-100 font-display flex items-center gap-2">
                <UserPlus size={16} className="text-indigo-400" />
                Ingest New Shopper Profile
              </h3>
              <button 
                onClick={() => setIsCustomerModalOpen(false)}
                className="text-zinc-500 hover:text-zinc-300 p-1 rounded-lg hover:bg-zinc-800/50 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px]">Full Shopper Name</label>
                <input
                   type="text"
                  required
                  placeholder="e.g. Liam Gallagher"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-855 border-zinc-800 bg-zinc-900 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-zinc-100 placeholder:text-zinc-650 placeholder:text-zinc-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px]">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="liam.g@example.com"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-900 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-zinc-100 placeholder:text-zinc-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px]">Phone (Messaging Wire)</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 012-3456"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-900 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-zinc-100 placeholder:text-zinc-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px]">Resident City</label>
                  <input
                    type="text"
                    required
                    placeholder="Seattle, San Francisco, New York"
                    value={custCity}
                    onChange={(e) => setCustCity(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-900 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-zinc-100 placeholder:text-zinc-650"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px]">Age (Shopper Demographic)</label>
                  <input
                    type="number"
                    min="12"
                    max="110"
                    value={custAge}
                    onChange={(e) => setCustAge(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-900 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-zinc-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px]">Loyalty Standing Tier</label>
                  <select
                    value={custTier}
                    onChange={(e) => setCustTier(e.target.value as LoyaltyTier)}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-900 text-zinc-100 rounded-xl focus:outline-none focus:border-indigo-500 font-medium cursor-pointer"
                  >
                    <option className="bg-zinc-950 text-zinc-100" value="bronze">Bronze</option>
                    <option className="bg-zinc-950 text-zinc-100" value="silver">Silver</option>
                    <option className="bg-zinc-950 text-zinc-100" value="gold">Gold</option>
                    <option className="bg-zinc-950 text-zinc-100" value="platinum">Platinum</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px]">Preferred Segment</label>
                  <select
                    value={custCategory}
                    onChange={(e) => setCustCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-800 bg-zinc-900 text-zinc-100 rounded-xl focus:outline-none focus:border-indigo-500 font-medium cursor-pointer"
                  >
                    <option className="bg-zinc-950 text-zinc-100" value="Fashion">Fashion</option>
                    <option className="bg-zinc-950 text-zinc-100" value="Coffee">Coffee</option>
                    <option className="bg-zinc-950 text-zinc-100" value="Beauty">Beauty</option>
                    <option className="bg-zinc-950 text-zinc-100" value="Electronics">Electronics</option>
                    <option className="bg-zinc-950 text-zinc-100" value="General">General</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCustomerModalOpen(false)}
                  className="px-4 py-2 border border-zinc-800 text-zinc-400 hover:bg-zinc-900 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-505 bg-indigo-500 text-white rounded-xl font-semibold shadow-[0_0_12px_rgba(79,70,229,0.3)] cursor-pointer"
                >
                  Confirm Ingestion
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Modal: Log Order Form */}
      {isOrderModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-zinc-950 rounded-3xl max-w-sm w-full shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-zinc-800/80 overflow-hidden text-xs text-zinc-300">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900">
              <h3 className="font-bold text-sm text-zinc-100 font-display flex items-center gap-2">
                <DollarSign size={16} className="text-emerald-400" />
                Log Completed Transaction
              </h3>
              <button 
                onClick={() => setIsOrderModalOpen(false)}
                className="text-zinc-500 hover:text-zinc-350 p-1 rounded-lg hover:bg-zinc-800/50 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="p-4 space-y-4">
              <div className="space-y-1">
                <label className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px]">Checkout Amount ($ USD)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="85.00"
                  value={orderAmount}
                  onChange={(e) => setOrderAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-800 bg-zinc-900 text-zinc-100 rounded-xl focus:outline-none focus:border-indigo-500 font-medium font-mono text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-500 uppercase tracking-wider text-[9px]">Quantity Item Count</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  required
                  value={orderItemsCount}
                  onChange={(e) => setOrderItemsCount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-zinc-800 bg-zinc-900 text-zinc-100 rounded-xl focus:outline-none focus:border-indigo-500 font-medium font-mono text-sm"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setIsOrderModalOpen(false)}
                  className="px-3.5 py-1.5 border border-zinc-800 text-zinc-400 hover:bg-zinc-900 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold shadow-[0_0_12px_rgba(16,185,129,0.3)] cursor-pointer"
                >
                  Add Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );;
}
