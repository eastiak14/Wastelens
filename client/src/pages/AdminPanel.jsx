import { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  ShieldCheck, Package, Plus, Edit3, Trash2, Search,
  X, CheckCircle2, AlertCircle, Loader, Cpu, Database
} from 'lucide-react';

const CATEGORIES = ['Protein', 'Vegetable', 'Fruit', 'Dairy', 'Grain', 'Bakery', 'Ready Food', 'Other'];
const UNITS = ['kg', 'pcs', 'L', 'dozen', 'loaf'];

function ProductModal({ mode, initialProduct, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: initialProduct?.name || '',
    category: initialProduct?.category || 'Protein',
    unit: initialProduct?.unit || 'kg',
    quantity: initialProduct?.quantity ?? 20,
    normal_price: initialProduct?.normal_price ?? 250,
    cost_price: initialProduct?.cost_price ?? 150,
    shelf_life_days: initialProduct?.shelf_life_days ?? 5,
    reorder_point: initialProduct?.reorder_point ?? 10,
    expiry_date: initialProduct?.expiry_date || new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (mode === 'create') {
        await api.createAdminProduct(form);
      } else {
        await api.updateAdminProduct(initialProduct.id, form);
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="card w-full max-w-lg space-y-4 border-theme shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-heading flex items-center gap-2">
            {mode === 'create' ? <Plus className="w-4 h-4 text-emerald-500" /> : <Edit3 className="w-4 h-4 text-teal-500" />}
            {mode === 'create' ? 'Add Menu / Inventory Item' : 'Update Inventory Item'}
          </h3>
          <button onClick={onClose} className="text-muted hover:text-body">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-500 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-body block mb-1">Product Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Grilled Chicken Wrap"
              className="w-full px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading focus:outline-none focus:border-emerald-500 focus:surface-subtle"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-body block mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading focus:outline-none focus:border-emerald-500"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-body block mb-1">Unit</label>
              <select
                value={form.unit}
                onChange={(e) => setForm(f => ({ ...f, unit: e.target.value }))}
                className="w-full px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading focus:outline-none focus:border-emerald-500"
              >
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-body block mb-1">Stock Qty</label>
              <input
                type="number"
                step="0.5"
                min="0"
                required
                value={form.quantity}
                onChange={(e) => setForm(f => ({ ...f, quantity: e.target.value }))}
                className="w-full px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-body block mb-1">Selling Price (৳)</label>
              <input
                type="number"
                min="1"
                required
                value={form.normal_price}
                onChange={(e) => setForm(f => ({ ...f, normal_price: e.target.value }))}
                className="w-full px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-body block mb-1">Cost Price (৳)</label>
              <input
                type="number"
                min="1"
                required
                value={form.cost_price}
                onChange={(e) => setForm(f => ({ ...f, cost_price: e.target.value }))}
                className="w-full px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-body block mb-1">Reorder Point</label>
              <input
                type="number"
                min="0"
                required
                value={form.reorder_point}
                onChange={(e) => setForm(f => ({ ...f, reorder_point: e.target.value }))}
                className="w-full px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-body block mb-1">Shelf Life (days)</label>
              <input
                type="number"
                min="1"
                required
                value={form.shelf_life_days}
                onChange={(e) => setForm(f => ({ ...f, shelf_life_days: e.target.value }))}
                className="w-full px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-body block mb-1">Expiry Date</label>
              <input
                type="date"
                required
                value={form.expiry_date}
                onChange={(e) => setForm(f => ({ ...f, expiry_date: e.target.value }))}
                className="w-full px-3 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary text-xs">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary text-xs flex items-center gap-1.5">
              {saving && <Loader className="w-3.5 h-3.5 animate-spin" />}
              {mode === 'create' ? 'Add Item' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminPanel() {
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [modalState, setModalState] = useState(null);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAdminOverview();
      setProducts(res.products || []);
      setStats(res.stats || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}" from restaurant inventory?`)) return;
    setError('');
    try {
      await api.deleteAdminProduct(item.id);
      setToast(`Deleted "${item.name}" from inventory.`);
      loadOverview();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    const matchesCat = catFilter === 'ALL' || p.category === catFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-heading flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-emerald-500" />
            Admin Control Panel
          </h1>
          <p className="text-muted text-sm mt-1">
            Manage restaurant menu items, stock quantities, pricing, expiry dates, and AI engine status.
          </p>
        </div>

        <button
          onClick={() => setModalState({ mode: 'create' })}
          className="btn-primary flex items-center gap-2 w-fit"
        >
          <Plus className="w-4 h-4" />
          Add Inventory Item
        </button>
      </div>

      {/* System & Restaurant Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Tracked Products</span>
            <Package className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-heading mt-1">{stats.total_products ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Total Stock Cost</span>
            <Database className="w-4 h-4 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-500 mt-1">
            ৳{(stats.total_inventory_value ?? 0).toLocaleString()}
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">Gemini AI Pool</span>
            <Cpu className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-lg font-bold text-heading mt-1">
            {stats.gemini_keys > 0 ? `${stats.gemini_keys} Key(s) Active` : 'Not Configured'}
          </div>
          <div className="text-[11px] text-muted font-mono">{stats.gemini_model || 'gemini-3.1-flash-lite'}</div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted">RAG Knowledge Base</span>
            <Database className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-teal-500 mt-1">{stats.knowledge_docs ?? 0}</div>
          <div className="text-[11px] text-muted">Market intelligence docs</div>
        </div>
      </div>

      {toast && (
        <div className="card-sm bg-emerald-50 border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
          <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" />{toast}</span>
          <button onClick={() => setToast('')} className="text-muted hover:text-body"><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {error && (
        <div className="card-sm bg-rose-50 border-rose-200 text-xs text-rose-500 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-500" />{error}
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products or categories..."
            className="w-full pl-10 pr-4 py-2 surface-subtle border border-theme rounded-xl text-sm text-heading placeholder:text-muted focus:outline-none focus:border-emerald-500"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3.5 py-2 surface-subtle border border-theme rounded-xl text-sm text-body focus:outline-none focus:border-emerald-500"
        >
          <option value="ALL">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Inventory Management Table */}
      <div className="card overflow-x-auto p-0">
        {loading ? (
          <div className="py-12 text-center text-muted text-sm">Loading restaurant inventory...</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-theme surface-subtle text-left text-xs text-muted uppercase tracking-wider">
                <th className="py-3.5 px-5">Product</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Price / Cost</th>
                <th className="py-3.5 px-4">Expiry</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:surface-subtle transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="font-semibold text-heading">{item.name}</div>
                    <div className="text-[11px] text-muted font-mono">{item.sku || item.id}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs surface-subtle text-body border border-theme font-medium">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-heading">
                    {item.quantity ?? 0} {item.unit}
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <span className="text-emerald-500 font-bold">৳{item.normal_price}</span>
                    <span className="text-muted ml-1.5">/ ৳{item.cost_price}</span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-body font-mono">
                    {item.expiry_date || '—'}
                  </td>
                  <td className="py-3.5 px-5 text-right space-x-2">
                    <button
                      onClick={() => setModalState({ mode: 'edit', product: item })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg surface-subtle hover:bg-emerald-50 text-body hover:text-emerald-500 text-xs font-medium transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg surface-subtle hover:bg-rose-50 text-body hover:text-rose-500 text-xs font-medium transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-muted text-sm">
                    No matching inventory items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {modalState && (
        <ProductModal
          mode={modalState.mode}
          initialProduct={modalState.product}
          onClose={() => setModalState(null)}
          onSaved={() => {
            setToast(modalState.mode === 'create' ? 'New inventory item added.' : 'Inventory item updated.');
            setModalState(null);
            loadOverview();
          }}
        />
      )}
    </div>
  );
}
