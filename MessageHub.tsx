import React, { useEffect, useState } from "react";
import { 
  CloudLightning, 
  RefreshCw, 
  MessageSquare, 
  Smartphone, 
  Mail, 
  Compass, 
  HelpCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  X
} from "lucide-react";
import { CommunicationLog, CampaignChannel } from "../types.js";

interface MessageHubProps {
  logs: CommunicationLog[];
  onRefresh: () => void;
  loading: boolean;
}

export default function MessageHub({ logs, onRefresh, loading }: MessageHubProps) {
  const [selectedLog, setSelectedLog] = useState<CommunicationLog | null>(null);

  // Auto-polling interval: refreshes logs list every 1.5 seconds to capture delivery callbacks in real-time!
  useEffect(() => {
    // Refresh once on mount
    onRefresh();

    const interval = setInterval(() => {
      onRefresh();
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "sending": return "bg-sky-950/40 text-sky-400 border-sky-900/60 animate-pulse";
      case "sent": return "bg-indigo-950/40 text-indigo-400 border-indigo-900/60";
      case "delivered": return "bg-blue-950/40 text-blue-400 border-blue-900/60";
      case "failed": return "bg-rose-950/40 text-rose-400 border-rose-900/60";
      case "opened": return "bg-teal-950/40 text-teal-400 border-teal-950/60 font-bold";
      case "read": return "bg-emerald-950/40 text-emerald-400 border-emerald-900/60 font-semibold";
      case "clicked": return "bg-amber-950/40 text-amber-400 border-amber-900/60 font-extrabold shadow-[0_2px_8px_rgba(245,158,11,0.15)]";
      default: return "bg-zinc-950 text-zinc-500 border-zinc-850";
    }
  };

  const getChannelIcon = (chan: CampaignChannel) => {
    switch (chan) {
      case "WhatsApp": return <MessageSquare size={13} className="text-emerald-400" />;
      case "SMS": return <Smartphone size={13} className="text-blue-400" />;
      case "Email": return <Mail size={13} className="text-indigo-450 text-indigo-400" />;
      case "RCS": return <Compass size={13} className="text-purple-400" />;
      default: return <HelpCircle size={13} />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs text-zinc-300">
      
      {/* Left Column: Outbound Logs Stream */}
      <div className="bg-zinc-900 rounded-3xl border border-zinc-800/80 lg:col-span-2 overflow-hidden flex flex-col h-[520px] shadow-[0_4px_24px_rgba(0,0,0,0.3)]">
        <div className="p-4 border-b border-zinc-800 bg-zinc-950/10 flex justify-between items-center">
          <div>
            <h2 className="font-bold text-sm text-zinc-100 font-display flex items-center gap-2">
              <CloudLightning size={16} className="text-indigo-400 animate-bounce" />
              Simulated Message Delivery Stream
            </h2>
            <p className="text-[11px] text-zinc-400">Live outbound dispatches. Auto-polling callbacks in real-time.</p>
          </div>
          
          <button
            onClick={onRefresh}
            className="p-1 px-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white font-bold border border-indigo-700 cursor-pointer flex items-center gap-1.5 transition-colors text-[11px] shadow-[0_2px_8px_rgba(79,70,229,0.2)]"
          >
            <RefreshCw size={12} className={`${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {logs.length === 0 ? (
          <div className="p-16 text-center text-zinc-505 text-zinc-500 flex flex-col items-center justify-center space-y-2 h-full">
            <Clock size={32} className="text-zinc-650 text-zinc-600" />
            <p className="font-bold text-zinc-400">Outbound stream is empty</p>
            <p className="text-[11px] text-zinc-500">Trigger standard segment campaign dispatches to monitor lifecycles.</p>
          </div>
        ) : (
          <div className="overflow-y-auto flex-1">
            <table className="w-full text-left text-[11px] border-collapse relative">
              <thead className="bg-zinc-950/50 text-zinc-400 uppercase font-bold text-[9px] tracking-wider border-b border-zinc-800 sticky top-0 bg-zinc-950 z-10 whitespace-nowrap">
                <tr>
                  <th className="py-2.5 px-4 font-bold">Recipient Info</th>
                  <th className="py-2.5 px-3">Campaign</th>
                  <th className="py-2.5 px-3">Channel</th>
                  <th className="py-2.5 px-3 text-center">Outcome Status</th>
                  <th className="py-2.5 px-4 text-right font-mono text-[9px]">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-805 divide-zinc-800/50 font-semibold text-zinc-300 whitespace-nowrap">
                {logs.slice().reverse().map((log, idx) => (
                  <tr 
                    key={idx} 
                    onClick={() => setSelectedLog(log)}
                    className={`hover:bg-zinc-800/15 transition-colors cursor-pointer ${selectedLog?.id === log.id ? "bg-zinc-800/20" : ""}`}
                  >
                    {/* Recipient */}
                    <td className="py-3 px-4">
                      <div>
                        <span className="font-bold text-zinc-100 block text-xs">{log.customerName}</span>
                        <span className="text-[10px] text-zinc-500 font-medium">{log.customerEmail}</span>
                      </div>
                    </td>

                    {/* Campaign link */}
                    <td className="py-3 px-3">
                      <span className="truncate max-w-[130px] block font-semibold text-zinc-300">{log.campaignName}</span>
                    </td>

                    {/* Outbound Badges */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1 text-[10px] bg-zinc-950 border border-zinc-800/80 rounded px-1.5 py-0.5 w-fit font-bold">
                        {getChannelIcon(log.channel)}
                        <span>{log.channel}</span>
                      </div>
                    </td>

                    {/* Progress States */}
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${getStatusBadgeClass(log.status)}`}>
                        {log.status}
                      </span>
                    </td>

                    {/* Click details */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1 text-indigo-400 font-bold hover:underline">
                        <span>Inspect</span>
                        <ChevronRight size={13} />
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Right Column: Log Callback Timeline audit */}
      <div className="lg:col-span-1 bg-zinc-900 p-5 rounded-3xl border border-zinc-800/80 h-fit min-h-[400px] flex flex-col justify-between shadow-[0_4px_24px_rgba(0,0,0,0.3)]">
        
        {!selectedLog ? (
          <div className="flex flex-col items-center justify-center text-center space-y-3 h-80 py-8 text-zinc-500">
            <Clock size={28} className="text-zinc-600" />
            <h3 className="font-bold text-zinc-300 font-display">Log Auditor</h3>
            <p className="text-[11px] leading-relaxed max-w-[200px] text-zinc-500">
              Select any individual customer communication from the live stream to inspect its asynchronous callbacks and transmission timeline.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            
            {/* Context Info header */}
            <div className="pb-3 border-b border-zinc-800 flex justify-between items-start">
              <div>
                <span className="text-[9px] uppercase font-bold text-zinc-500">Transmission Metadata</span>
                <h3 className="font-bold text-sm text-zinc-100 block mt-0.5 uppercase">{selectedLog.customerName}</h3>
                <code className="text-[10px] text-indigo-400 font-mono">{selectedLog.id}</code>
              </div>
              <button 
                onClick={() => setSelectedLog(null)}
                className="text-zinc-500 hover:text-zinc-300 p-1 rounded-md hover:bg-zinc-800 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Campaign message snapshot */}
            <div className="space-y-1">
              <span className="text-[9px] uppercase font-bold text-zinc-500">Message Copy Dispatched</span>
              <div className="p-3 bg-zinc-950 border border-zinc-805 border-zinc-850 rounded-xl leading-relaxed text-[11px] text-zinc-300 italic">
                "{selectedLog.message}"
              </div>
            </div>

            {/* Conversions Attribution Box */}
            {selectedLog.attributionOrderAmount && (
              <div className="p-3 bg-emerald-950/35 border border-emerald-900/60 text-emerald-400 rounded-xl space-y-1">
                <div className="text-[9px] uppercase font-bold text-emerald-400 flex items-center gap-1.5">
                  <TrendingUp size={11} />
                  Conversion Attributed
                </div>
                <p className="font-bold text-xs text-zinc-300">Simulated checkout purchase placed worth <span className="font-mono text-sm block font-extrabold text-emerald-400 mt-1">${selectedLog.attributionOrderAmount.toFixed(2)} USD</span></p>
              </div>
            )}

            {/* Callback History Logs */}
            <div className="space-y-2">
              <span className="text-[9px] uppercase font-bold text-zinc-500 block pb-1 border-b border-zinc-855 border-zinc-800/40">Asynchronous Callback History</span>
              <div className="relative pl-4 border-l border-zinc-800 space-y-4">
                
                {selectedLog.statusHistory.map((history, hIdx) => {
                  const stamp = new Date(history.timestamp);
                  const timestr = stamp.toTimeString().split(' ')[0] + "." + stamp.getMilliseconds();
                  
                  return (
                    <div key={hIdx} className="relative">
                      {/* Node circle */}
                      <span className="absolute -left-[20.5px] top-1.5 w-2.5 h-2.5 rounded-full border bg-zinc-950 border-zinc-800" />
                      
                      <div>
                        <div className="flex justify-between text-[10px]">
                          <span className="font-bold uppercase text-zinc-300">{history.status}</span>
                          <span className="text-zinc-500 font-mono">{timestr}</span>
                        </div>
                        <p className="text-[10px] text-zinc-550 text-zinc-505 text-zinc-500 mt-0.5 font-medium">Ingested via provider callback receipt loop.</p>
                      </div>
                    </div>
                  );
                })}

              </div>
            </div>

          </div>
        )}

        {/* Action guidelines */}
        {selectedLog && (
          <div className="pt-4 mt-6 border-t border-zinc-800 text-[10px] text-zinc-500 leading-relaxed flex gap-1.5">
            <span>ℹ️</span>
            <span>Outcome simulations include a custom callback token and attribute orders dynamically based on random ratios to simulate real shopper checkouts.</span>
          </div>
        )}

      </div>

    </div>
  );
}
