import { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import {
  Globe, Search, BookOpen, Sparkles, Database, ArrowRight,
  Loader, Info, Plus, CheckCircle2, Layers, ChevronDown, Check
} from 'lucide-react';

export default function MarketIntelligence() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const categoryRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [ragResult, setRagResult] = useState(null);
  const [knowledgeList, setKnowledgeList] = useState([]);
  const [activeTab, setActiveTab] = useState('query');

  // Add knowledge form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEntry, setNewEntry] = useState({ category: 'price_data', title: '', content: '' });
  const [savingEntry, setSavingEntry] = useState(false);
  const [entryMessage, setEntryMessage] = useState('');

  const sampleQueries = [
    { text: 'How will Ramadan and Eid affect protein demand and overnight spoilage?', cat: 'seasonal_trend' },
    { text: 'Current Karwan Bazar wholesale prices for chicken and beef in Dhaka', cat: 'price_data' },
    { text: 'Supplier lead times and traffic window constraints in Dhaka', cat: 'supplier_info' },
    { text: 'Shelf life rules for prepared biriyani and sandwiches in tropical heat', cat: 'shelf_life' },
    { text: 'Winter vegetable harvest pricing impact on tomato and spinach', cat: 'seasonal_trend' }
  ];

  const categories = [
    { id: '', label: 'All Knowledge Types' },
    { id: 'seasonal_trend', label: 'Seasonal & Cultural Trends' },
    { id: 'price_data', label: 'Wholesale & Retail Prices' },
    { id: 'supplier_info', label: 'Supplier Lead Times & Logistics' },
    { id: 'shelf_life', label: 'Shelf Life & Perishability Rules' },
    { id: 'market_trend', label: 'Consumer & Delivery Trends' },
    { id: 'procurement_rule', label: 'Procurement Safety Stock' },
    { id: 'events_holidays', label: 'Holidays & Event Surges' },
  ];

  const loadKnowledge = () => {
    api.getKnowledge()
      .then(res => setKnowledgeList(res.entries || []))
      .catch(console.error);
  };

  useEffect(() => {
    loadKnowledge();
    handleSearch('How do Karwan Bazar lead times and high temperature affect chicken shelf life?');
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target)) {
        setCategoryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (textToSearch = query, catFilter = category) => {
    const q = textToSearch.trim();
    if (!q) return;

    setLoading(true);
    try {
      const res = await api.queryRAG(q, catFilter || undefined);
      setRagResult(res);
      setQuery(q);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddKnowledge = async (e) => {
    e.preventDefault();
    if (!newEntry.title.trim() || !newEntry.content.trim()) return;
    setSavingEntry(true);
    setEntryMessage('');
    try {
      await api.addKnowledge(newEntry);
      setNewEntry({ category: 'price_data', title: '', content: '' });
      setShowAddForm(false);
      setEntryMessage('Knowledge document added to RAG store.');
      loadKnowledge();
    } catch (err) {
      setEntryMessage(`Error: ${err.message}`);
    } finally {
      setSavingEntry(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-heading flex items-center gap-2.5">
            <Globe className="w-7 h-7 text-teal-500" />
            RAG Market Intelligence
          </h1>
          <p className="text-muted text-sm mt-1">
            Retrieval-Augmented Generation grounded in Bangladesh food market prices, Dhaka supply logistics, and seasonal demand data.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="status-pill">RAG Knowledge Engine</span>
        </div>
      </div>

      {/* How RAG Works Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="card-sm flex items-start gap-3 border-cyan-500/15">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-teal-500 flex items-center justify-center font-bold text-xs flex-shrink-0">1</div>
          <div>
            <div className="text-xs font-semibold text-heading">Retrieve Local Docs</div>
            <p className="text-[11px] text-muted mt-0.5">Searches verified wholesale prices, lead times, and shelf-life rules.</p>
          </div>
        </div>
        <div className="card-sm flex items-start gap-3 border-cyan-500/15">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-teal-500 flex items-center justify-center font-bold text-xs flex-shrink-0">2</div>
          <div>
            <div className="text-xs font-semibold text-heading">Ground AI Context</div>
            <p className="text-[11px] text-muted mt-0.5">Feeds top-ranked market chunks to the AI so answers stay factual.</p>
          </div>
        </div>
        <div className="card-sm flex items-start gap-3 border-cyan-500/15">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-teal-500 flex items-center justify-center font-bold text-xs flex-shrink-0">3</div>
          <div>
            <div className="text-xs font-semibold text-heading">Actionable Synthesis</div>
            <p className="text-[11px] text-muted mt-0.5">Produces buying, storage, and pricing guidance in BDT (৳).</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-theme pb-3">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('query')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'query'
                ? 'bg-cyan-500/20 text-teal-500 border border-cyan-500/30'
                : 'text-muted hover:text-heading'
            }`}
          >
            <Search className="w-4 h-4" />
            Market Query & AI Synthesis
          </button>
          <button
            onClick={() => setActiveTab('knowledge')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'knowledge'
                ? 'bg-cyan-500/20 text-teal-500 border border-cyan-500/30'
                : 'text-muted hover:text-heading'
            }`}
          >
            <Database className="w-4 h-4" />
            Knowledge Base ({knowledgeList.length})
          </button>
        </div>

        <button
          onClick={() => {
            setActiveTab('knowledge');
            setShowAddForm(v => !v);
          }}
          className="btn-secondary text-xs flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5 text-teal-500" />
          Add Market Intel
        </button>
      </div>

      {entryMessage && (
        <div className="card-sm bg-emerald-500/10 border-emerald-500/30 text-xs text-emerald-500 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {entryMessage}
        </div>
      )}

      {activeTab === 'query' ? (
        <div className="space-y-6">
          <div className="card space-y-4 relative z-20">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-muted absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Ask market intelligence (e.g. Dhaka egg price trends, Hilsa seasonality, Karwan Bazar delivery)..."
                  className="w-full pl-10 pr-4 py-2.5 surface-subtle border border-theme rounded-xl text-sm text-heading placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="relative min-w-[230px]" ref={categoryRef}>
                <button
                  type="button"
                  onClick={() => setCategoryOpen((o) => !o)}
                  className="w-full px-3.5 py-2.5 surface-subtle border border-theme rounded-xl text-sm text-heading flex items-center justify-between gap-2 focus:outline-none focus:border-cyan-500 transition-colors"
                >
                  <span className="truncate">
                    {categories.find((c) => c.id === category)?.label || 'All Knowledge Types'}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-muted transition-transform ${categoryOpen ? 'rotate-180' : ''}`} />
                </button>

                {categoryOpen && (
                  <div
                    className="absolute right-0 mt-2 w-full min-w-[250px] rounded-xl border shadow-2xl z-50 py-1.5 backdrop-blur-xl"
                    style={{ backgroundColor: 'var(--bg-sidebar)', borderColor: 'var(--border-theme)' }}
                  >
                    {categories.map((c) => {
                      const selected = c.id === category;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setCategory(c.id);
                            setCategoryOpen(false);
                            if (query) handleSearch(query, c.id);
                          }}
                          className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between transition-colors ${
                            selected
                              ? 'bg-emerald-500/15 text-emerald-500 font-medium'
                              : 'text-body hover:bg-emerald-500/10 hover:text-heading'
                          }`}
                        >
                          <span className="truncate">{c.label}</span>
                          {selected && <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                onClick={() => handleSearch()}
                disabled={loading}
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-medium rounded-xl text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Retrieve & Synthesize
              </button>
            </div>

            <div>
              <div className="text-xs text-muted mb-2 flex items-center gap-1.5 font-medium">
                <BookOpen className="w-3.5 h-3.5 text-teal-500" />
                Sample Market Inquiries:
              </div>
              <div className="flex flex-wrap gap-2">
                {sampleQueries.map((sq, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setCategory(sq.cat);
                      handleSearch(sq.text, sq.cat);
                    }}
                    className="text-xs surface-subtle hover:surface-subtle border border-theme text-body px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <span>{sq.text}</span>
                    <ArrowRight className="w-3 h-3 text-teal-500" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="card py-16 text-center space-y-3">
              <Loader className="w-8 h-8 text-teal-500 animate-spin mx-auto" />
              <div className="text-heading font-medium">Querying Market Knowledge Base...</div>
              <p className="text-xs text-muted">
                Ranking local commodity docs → Assembling context → Generating synthesis
              </p>
            </div>
          ) : ragResult ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <div className="card border-cyan-500/25 bg-cyan-500/[0.03]">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-teal-500" />
                      <h3 className="font-semibold text-heading text-base">Market Intelligence Synthesis</h3>
                    </div>
                    <span className="status-pill">
                      {ragResult.ai_powered ? '✦ Gemini Grounded' : '⚡ Knowledge Grounded'}
                    </span>
                  </div>

                  <div className="text-sm text-heading leading-relaxed whitespace-pre-line surface-subtle p-4 rounded-xl border border-theme">
                    {ragResult.synthesis}
                  </div>

                  <div className="mt-4 pt-3 border-t border-theme flex items-center justify-between text-xs text-muted">
                    <span>Pipeline: <span className="font-mono text-teal-500">{ragResult.pipeline}</span></span>
                    <span>Retrieved Docs: <strong className="text-heading">{ragResult.retrieved_count}</strong></span>
                  </div>
                </div>

                <div className="card-sm bg-blue-500/5 border-blue-500/20 text-xs text-body flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-sky-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-sky-500">Grounded Accuracy: </span>
                    Responses are anchored in your Bangladesh Market Knowledge Base (wholesale prices, logistics windows, and perishability rules) to prevent fabricated numbers.
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-heading text-sm flex items-center gap-2">
                    <Layers className="w-4 h-4 text-teal-500" />
                    Retrieved Grounding Documents ({ragResult.retrieved_documents?.length || 0})
                  </h3>
                  <span className="text-xs text-muted font-mono">Relevance Rank</span>
                </div>

                {ragResult.retrieved_documents?.length === 0 ? (
                  <div className="card text-center py-8 text-muted text-xs">
                    No matching documents found in knowledge base for this query.
                  </div>
                ) : (
                  ragResult.retrieved_documents.map((doc, idx) => (
                    <div key={doc.id || idx} className="card-sm space-y-2 border-l-4 border-l-cyan-500">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-medium text-heading text-xs leading-snug">{doc.title}</h4>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-teal-500 whitespace-nowrap">
                          Score: {doc.relevance_score}
                        </span>
                      </div>
                      <p className="text-[11px] text-body line-clamp-3 leading-relaxed">
                        {doc.excerpt}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-muted pt-1 border-t border-theme">
                        <span className="capitalize">{doc.category.replace('_', ' ')}</span>
                        <span className="font-mono">{doc.source}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          {showAddForm && (
            <form onSubmit={handleAddKnowledge} className="card space-y-3 border-cyan-500/30">
              <div className="text-sm font-semibold text-heading">Add New Market Intelligence Document</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <select
                  value={newEntry.category}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, category: e.target.value }))}
                  className="px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading"
                >
                  {categories.filter(c => c.id).map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Title (e.g. Karwan Bazar Tomato Price Surge)"
                  value={newEntry.title}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, title: e.target.value }))}
                  className="px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading"
                />
              </div>
              <textarea
                rows={3}
                required
                placeholder="Enter detailed market context, prices in ৳, lead times, or storage rules..."
                value={newEntry.content}
                onChange={(e) => setNewEntry(prev => ({ ...prev, content: e.target.value }))}
                className="w-full px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary text-xs">Cancel</button>
                <button type="submit" disabled={savingEntry} className="btn-primary text-xs">
                  {savingEntry ? 'Saving...' : 'Save to Knowledge Base'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {knowledgeList.map((entry) => (
              <div key={entry.id} className="card-sm space-y-2 hover:border-cyan-500/30 transition-colors flex flex-col">
                <div className="flex items-start justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] uppercase font-semibold bg-cyan-500/10 text-teal-500 border border-cyan-500/20">
                    {entry.category.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] text-muted font-mono">{entry.source}</span>
                </div>
                <h4 className="font-medium text-heading text-sm">{entry.title}</h4>
                {entry.content && (
                  <p className="text-xs text-muted line-clamp-2 flex-1">{entry.content}</p>
                )}
                <button
                  onClick={() => {
                    setActiveTab('query');
                    setQuery(entry.title);
                    handleSearch(entry.title, entry.category);
                  }}
                  className="w-full text-center py-1.5 surface-subtle hover:bg-cyan-500/10 hover:text-teal-500 text-body text-xs rounded-lg transition-colors"
                >
                  Query with this context →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
