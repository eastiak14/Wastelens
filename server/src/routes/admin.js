import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/database.js';
import { requireAuth, requireAdmin } from '../services/authService.js';
import { keyPool, MODEL } from '../services/geminiService.js';

const router = express.Router();

// All admin routes require authentication + admin role
router.use(requireAuth, requireAdmin);

// GET /api/admin/overview — Restaurant & AI system overview
router.get('/overview', (req, res) => {
  try {
    const db = getDb();
    const products = db.prepare(`
      SELECT p.*, i.id as inventory_id, i.quantity, i.expiry_date, i.location
      FROM products p
      LEFT JOIN inventory i ON i.product_id = p.id
      ORDER BY p.name ASC
    `).all();

    const knowledgeCount = db.prepare('SELECT COUNT(*) as c FROM market_knowledge').get()?.c ?? 0;
    const totalValue = products.reduce((sum, p) => sum + ((p.quantity || 0) * (p.cost_price || 0)), 0);

    res.json({
      stats: {
        total_products: products.length,
        total_inventory_value: Math.round(totalValue),
        knowledge_docs: knowledgeCount,
        gemini_keys: keyPool.keys.length,
        gemini_model: MODEL,
      },
      products,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/products — Create new product & inventory entry
router.post('/products', (req, res) => {
  try {
    const {
      name,
      category = 'Vegetable',
      unit = 'kg',
      normal_price,
      cost_price,
      shelf_life_days = 5,
      reorder_point = 10,
      quantity = 0,
      expiry_date,
    } = req.body;

    if (!name?.trim() || normal_price == null || cost_price == null) {
      return res.status(400).json({ error: 'Product name, normal price, and cost price are required.' });
    }

    const db = getDb();
    const productId = `p_${uuidv4().slice(0, 8)}`;
    const invId = `inv_${uuidv4().slice(0, 8)}`;
    const sku = `SKU-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const defaultExpiry = (() => {
      if (expiry_date) return expiry_date;
      const d = new Date();
      d.setDate(d.getDate() + Number(shelf_life_days || 5));
      return d.toISOString().split('T')[0];
    })();

    db.prepare(`
      INSERT INTO products (id, name, category, sku, unit, normal_price, cost_price, shelf_life_days, reorder_point)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run([
      productId,
      name.trim(),
      category,
      sku,
      unit,
      Number(normal_price),
      Number(cost_price),
      Number(shelf_life_days),
      Number(reorder_point),
    ]);

    db.prepare(`
      INSERT INTO inventory (id, product_id, quantity, expiry_date, location)
      VALUES (?, ?, ?, ?, 'main')
    `).run([invId, productId, Number(quantity), defaultExpiry]);

    res.status(201).json({ success: true, product_id: productId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/admin/products/:id — Update product & inventory entry
router.put('/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      category,
      unit,
      normal_price,
      cost_price,
      shelf_life_days,
      reorder_point,
      quantity,
      expiry_date,
    } = req.body;

    const db = getDb();
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    db.prepare(`
      UPDATE products
      SET name = ?, category = ?, unit = ?, normal_price = ?, cost_price = ?, shelf_life_days = ?, reorder_point = ?
      WHERE id = ?
    `).run([
      name?.trim() || existing.name,
      category || existing.category,
      unit || existing.unit,
      normal_price != null ? Number(normal_price) : existing.normal_price,
      cost_price != null ? Number(cost_price) : existing.cost_price,
      shelf_life_days != null ? Number(shelf_life_days) : existing.shelf_life_days,
      reorder_point != null ? Number(reorder_point) : existing.reorder_point,
      id,
    ]);

    const inv = db.prepare('SELECT * FROM inventory WHERE product_id = ?').get(id);
    if (inv) {
      db.prepare(`
        UPDATE inventory
        SET quantity = ?, expiry_date = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run([
        quantity != null ? Number(quantity) : inv.quantity,
        expiry_date || inv.expiry_date,
        inv.id,
      ]);
    } else if (quantity != null) {
      db.prepare(`
        INSERT INTO inventory (id, product_id, quantity, expiry_date, location)
        VALUES (?, ?, ?, ?, 'main')
      `).run([`inv_${uuidv4().slice(0, 8)}`, id, Number(quantity), expiry_date || null]);
    }

    res.json({ success: true, product_id: id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/admin/products/:id — Remove product and its inventory records
router.delete('/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const db = getDb();

    const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    db.prepare('DELETE FROM pricing_recommendations WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM waste_records WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM sales_history WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM inventory WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM products WHERE id = ?').run(id);

    res.json({ success: true, deleted_id: id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
