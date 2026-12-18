import { useState } from 'react';
import {
  Network, Database, Cpu, Zap, Layers, Server,
  ArrowRight, ShieldCheck, CheckCircle2, Copy, Check, ChevronDown, ChevronUp, Sparkles
} from 'lucide-react';

export default function Architecture() {
  const [copied, setCopied] = useState(false);
  const [selectedLayer, setSelectedLayer] = useState('agents');
  const [showMermaid, setShowMermaid] = useState(false);

  const mermaidSource = `flowchart TD
    subgraph SOURCELAYER ["1. Real-Time Data Sources"]
        POS["POS Cash Register Streams"]
        INV["Warehouse & Cooler Stock"]
        VIS["Shelf Vision Camera Feeds"]
        MKT["Bangladesh Market Commodities"]
        SUP["Supplier & Traffic Logistics"]
    end

    subgraph INGESTION ["2. Event Ingestion Bus"]
        SSE["SSE Live Stream"]
        VALIDATOR["Schema Validation & Event Bus"]
        SQLITE[("SQLite Storage")]
    end

    subgraph ORCHESTRATOR ["3. Multi-Agent AI Orchestration Layer"]
        DEMAND["Demand Agent"]
        INVENTORY["Inventory Agent"]
        WASTE["Waste Agent"]
        MARKET["Market RAG Agent"]
        PRICING["Pricing Agent"]
        PROCUREMENT["Procurement Agent"]
        ORCH["Master Orchestrator Agent"]
    end

    subgraph DECISIONS ["4. Autonomous Decision Engine"]
        BUY_GATE["Buy / Do-Not-Buy Gating"]
        FIFO["FIFO Priority Sequence"]
        DISCOUNT_ACTION["Flash Discount Offers"]
    end

    subgraph IMPACT ["5. Impact & Copilot Engine"]
        SIM["30%+ Waste Reduction Simulator"]
        CO2["Carbon & Financial Ledger"]
        COPILOT["Gemini AI Copilot"]
    end

    POS & INV & VIS & MKT & SUP --> SSE --> VALIDATOR --> SQLITE --> ORCH
    ORCH --> DEMAND & INVENTORY & WASTE & MARKET & PRICING & PROCUREMENT --> ORCH
    ORCH --> BUY_GATE & FIFO & DISCOUNT_ACTION --> SIM --> CO2
    ORCH --> COPILOT`;

  const copyMermaid = () => {
    navigator.clipboard.writeText(mermaidSource);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const layersInfo = {
    sources: {
      title: 'Layer 1: Real-Time Data Sources',
      icon: Database,
      color: 'text-sky-500',
      accent: 'border-blue-500/30 bg-blue-500/5',
      description: 'Continuous ingest of POS sales, storage cooler status, shelf photographs, local commodity trends, and supplier transit updates.',
      items: [
        { name: 'POS Cash Register Streams', detail: 'Real-time sales receipts, hourly transaction velocity, and price-elasticity tags' },
        { name: 'Storage & Cooler Inventory', detail: 'Batch codes, arrival timestamps, shelf-life windows, and product SKU metadata' },
        { name: 'Shelf Vision Cameras', detail: 'Multimodal image ingestion analyzed via Gemini Vision visual parsing' },
        { name: 'Market Commodity Indices', detail: 'Dhaka Karwan Bazar wholesale price indices and seasonal festival calendars' },
        { name: 'Supplier Logistics Telemetry', detail: 'Dhaka traffic window constraints and supplier lead-time buffers (1–3 days)' },
        { name: 'Waste & Spoilage Logs', detail: 'Historical spoilage reasons, kitchen prep losses, and category decay rates' }
      ]
    },
    ingestion: {
      title: 'Layer 2: Event Ingestion & Normalization Bus',
      icon: Server,
      color: 'text-teal-500',
      accent: 'border-cyan-500/30 bg-cyan-500/5',
      description: 'Low-latency Server-Sent Events (SSE) pipeline with schema validation and SQLite database persistence.',
      items: [
        { name: 'SSE Event Streamer', detail: 'Persistent HTTP connection pushing live sales, inventory deltas, and expiry alerts' },
        { name: 'Decoupled Event Bus', detail: 'Asynchronous event handler preventing API bottlenecks under POS traffic surges' },
        { name: 'SQLite Persistence', detail: 'High-speed local relational storage with zero external database dependencies' }
      ]
    },
    agents: {
      title: 'Layer 3: Autonomous Multi-Agent Orchestrator',
      icon: Cpu,
      color: 'text-emerald-500',
      accent: 'border-emerald-500/30 bg-emerald-500/5',
      description: 'Six specialized autonomous AI agents collaborating to balance demand, perishability, pricing elasticity, and procurement cost.',
      items: [
        { name: 'Demand Agent', detail: 'Weighted moving average with day-of-week seasonality (weekend spikes)' },
        { name: 'Inventory Agent', detail: 'Tracks stock levels, days-of-supply remaining, and reorder trigger points' },
        { name: 'Waste Agent', detail: 'Calculates non-linear spoilage risk combining surplus volume and expiry hours' },
        { name: 'Market Intelligence (RAG) Agent', detail: 'Retrieves local market documents to ground seasonal and price shocks' },
        { name: 'Pricing Agent', detail: 'Computes margin-bounded dynamic markdown discounts (0–30%) for near-expiry items' },
        { name: 'Procurement Agent', detail: 'Generates purchase orders while enforcing DO NOT BUY gating on overstocked items' }
      ],
      orchestrator: {
        name: 'Master Orchestrator Agent',
        detail: 'Synthesizes all 6 specialized agent outputs via Gemini AI into a unified, explainable restaurant action plan.'
      }
    },
    decisions: {
      title: 'Layer 4: Autonomous Decision Engine',
      icon: Zap,
      color: 'text-amber-500',
      accent: 'border-amber-500/30 bg-amber-500/5',
      description: 'Translates agent consensus into operational actions executed automatically or queued for manager approval.',
      items: [
        { name: 'Procurement Gating', detail: 'Blocks unnecessary purchase orders when spoilage risk exceeds projected demand' },
        { name: 'Automated Flash Markdowns', detail: 'Pushes instant discount offers to restaurant POS/displays before food expires' },
        { name: 'FIFO Priority Routing', detail: 'Instructs kitchen staff which batch IDs to prep first based on hazard ranking' }
      ]
    },
    impact: {
      title: 'Layer 5: Impact & Copilot Verification Engine',
      icon: ShieldCheck,
      color: 'text-violet-500',
      accent: 'border-purple-500/30 bg-purple-500/5',
      description: 'Calculates waste reduction percentages, avoided carbon emissions (CO₂e), and explains decisions via Gemini Copilot.',
      items: [
        { name: '30%+ Waste Reduction Simulator', detail: 'Side-by-side benchmark demonstrating quantifiable waste & cost reduction' },
        { name: 'Carbon Impact Ledger', detail: 'Converts rescued food mass into avoided CO₂e emissions (2.5 kg CO₂e / kg)' },
        { name: 'Explainable AI Copilot', detail: 'Conversational Gemini AI interface grounded in live inventory and pricing traces' }
      ]
    }
  };

  const flowSteps = [
    { step: '01', title: 'Event Ingestion', sub: 'POS, Inventory, Vision & Market', badge: 'SSE Stream', color: 'border-blue-500/25 text-sky-500 bg-blue-500/10' },
    { step: '02', title: 'Deterministic Math', sub: 'Forecast & Spoilage Hazard', badge: 'Math Engine', color: 'border-cyan-500/25 text-teal-500 bg-cyan-500/10' },
    { step: '03', title: 'Multi-Agent Consensus', sub: '6 Agents + RAG → Orchestrator', badge: 'Gemini AI', color: 'border-emerald-500/30 text-emerald-500 bg-emerald-500/10' },
    { step: '04', title: 'Decision Dispatch', sub: 'Markdowns, PO Gate & FIFO', badge: 'Actions', color: 'border-amber-500/25 text-amber-500 bg-amber-500/10' },
    { step: '05', title: 'Impact Verification', sub: '30%+ Waste Cut & CO₂e Ledger', badge: 'Verified', color: 'border-purple-500/25 text-purple-300 bg-purple-500/10' },
  ];

  const current = layersInfo[selectedLayer];
  const CurrentIcon = current.icon;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-heading flex items-center gap-2.5">
            <Network className="w-7 h-7 text-emerald-500" />
            System Architecture
          </h1>
          <p className="text-muted text-sm mt-1">
            End-to-end technical blueprint illustrating real-time data flows, multi-agent orchestration, and impact verification.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="status-pill">Multi-Agent Architecture</span>
          <button
            onClick={copyMermaid}
            className="btn-secondary flex items-center gap-1.5 text-xs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied Mermaid!' : 'Copy Diagram'}
          </button>
        </div>
      </div>

      {/* Horizontal 5-Stage Pipeline Overview */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between border-b border-theme pb-3">
          <h3 className="font-semibold text-heading text-sm flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-500" />
            End-to-End Predictive Pipeline
          </h3>
          <span className="text-xs text-muted font-mono">Click any layer below to inspect</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-stretch">
          {flowSteps.map((s, idx) => (
            <div key={s.step} className="relative flex items-center">
              <div className={`w-full h-full p-3.5 rounded-xl border ${s.color} flex flex-col justify-between gap-2`}>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold opacity-80">STAGE {s.step}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/25">{s.badge}</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-heading">{s.title}</div>
                  <div className="text-[11px] text-body mt-0.5 leading-snug">{s.sub}</div>
                </div>
              </div>
              {idx < flowSteps.length - 1 && (
                <ArrowRight className="hidden md:block w-4 h-4 text-body flex-shrink-0 -mr-2.5 ml-0.5 z-10" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Layer Navigation Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {Object.entries(layersInfo).map(([key, info]) => {
          const Icon = info.icon;
          const active = selectedLayer === key;
          return (
            <button
              key={key}
              onClick={() => setSelectedLayer(key)}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                active
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-white shadow-lg shadow-emerald-950/30'
                  : 'border-theme surface-subtle text-muted hover:text-heading hover:border-theme'
              }`}
            >
              <Icon className={`w-5 h-5 mb-2 ${info.color}`} />
              <div className="font-semibold text-xs text-heading">{info.title.split(':')[0]}</div>
              <div className="text-[11px] text-muted truncate mt-0.5">{info.title.split(':')[1]}</div>
            </button>
          );
        })}
      </div>

      {/* Selected Layer Detail Card */}
      <div className="card space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${current.accent}`}>
              <CurrentIcon className={`w-5 h-5 ${current.color}`} />
            </div>
            <div>
              <h3 className="text-base font-bold text-heading">{current.title}</h3>
              <p className="text-xs text-muted mt-0.5">{current.description}</p>
            </div>
          </div>
          <span className="status-pill flex-shrink-0">Active Layer</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {current.items.map((item, idx) => (
            <div key={idx} className="surface-subtle p-3.5 rounded-xl border border-theme hover:border-theme transition-colors space-y-1.5">
              <div className="font-semibold text-xs text-heading flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                {item.name}
              </div>
              <div className="text-[11px] text-muted leading-relaxed pl-5">
                {item.detail}
              </div>
            </div>
          ))}
        </div>

        {current.orchestrator && (
          <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-emerald-500" />
              </div>
              <div>
                <div className="text-xs font-bold text-heading">{current.orchestrator.name}</div>
                <div className="text-xs text-body mt-0.5">{current.orchestrator.detail}</div>
              </div>
            </div>
            <span className="text-[11px] font-mono text-emerald-500 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-500/25 whitespace-nowrap">
              Consensus Layer
            </span>
          </div>
        )}
      </div>

      {/* Collapsible Mermaid Raw Definition */}
      <div className="card space-y-3">
        <button
          onClick={() => setShowMermaid(v => !v)}
          className="w-full flex items-center justify-between text-left"
        >
          <span className="text-xs font-mono text-muted">
            Mermaid Architecture Definition (Markdown Compatible)
          </span>
          <span className="text-xs text-emerald-500 flex items-center gap-1">
            {showMermaid ? <><ChevronUp className="w-4 h-4" /> Hide</> : <><ChevronDown className="w-4 h-4" /> Show</>}
          </span>
        </button>

        {showMermaid && (
          <pre className="text-[11px] font-mono text-body surface-subtle p-4 rounded-xl overflow-x-auto border border-theme">
            {mermaidSource}
          </pre>
        )}
      </div>
    </div>
  );
}
