/**
 * WASTELENS AI Copilot Service
 */
import { getDb } from '../db/database.js';
import { runCopilotTurn, keyPool, MODEL } from './geminiService.js';
import { calculateDaysRemaining } from './wasteEngine.js';

export async function runCopilot(message, history = []) {
  const db = getDb();
  const context = buildAppContext(db);

  if (keyPool.hasKeys()) {
    try {
      const result = await runCopilotTurn(message, context, history);
      return {
        response: result.text,
        powered_by: result.model || MODEL,
        ai_mode: 'gemini',
        data_note: `Grounded in live inventory (${context.summary.total_products} products)`
      };
    } catch (err) {
      console.error('[Copilot] Gemini error:', err.message);
    }
  }

  return {
    response: generateSmartFallbackResponse(message, context, !keyPool.hasKeys()),
    powered_by: 'local_intelligence',
    ai_mode: 'fallback',
    needs_api_key: !keyPool.hasKeys(),
    data_note: keyPool.hasKeys()
      ? 'Live database intelligence (Gemini rate-limited)'
      : 'Local database engine — Add GEMINI_API_KEY in server/.env for full generative AI'
  };
}

function buildAppContext(db) {
  const allInventory = db.prepare(`
    SELECT p.id, p.name, p.category, p.unit, p.normal_price, p.cost_price, p.reorder_point,
           i.quantity, i.expiry_date
    FROM inventory i JOIN products p ON i.product_id = p.id
    ORDER BY i.expiry_date ASC
  `).all().map(item => ({
    name: item.name,
    category: item.category,
    quantity: item.quantity,
    unit: item.unit,
    normal_price: item.normal_price,
    cost_price: item.cost_price,
    reorder_point: item.reorder_point,
    expiry_date: item.expiry_date,
    days_remaining: parseFloat(calculateDaysRemaining(item.expiry_date).toFixed(2)),
  }));

  const highRisk = allInventory.filter(i => i.days_remaining <= 2).slice(0, 12);
  const needsReorder = allInventory.filter(i => i.quantity <= i.reorder_point);

  const recentWaste = db.prepare(`
    SELECT p.name, SUM(w.quantity) as total_wasted, SUM(w.estimated_value) as total_value
    FROM waste_records w JOIN products p ON w.product_id = p.id
    WHERE w.waste_date >= date('now', '-7 days')
    GROUP BY p.name ORDER BY total_wasted DESC LIMIT 8
  `).all();

  const activePricing = db.prepare(`
    SELECT p.name, pr.original_price, pr.recommended_price, pr.discount_pct, pr.status, pr.reason
    FROM pricing_recommendations pr JOIN products p ON pr.product_id = p.id
    ORDER BY pr.created_at DESC LIMIT 8
  `).all();

  const totalInventoryValue = allInventory.reduce((sum, i) => sum + (i.quantity * i.cost_price), 0);

  return {
    summary: {
      total_products: allInventory.length,
      high_risk_count: highRisk.length,
      needs_reorder_count: needsReorder.length,
      total_inventory_value_bdt: Math.round(totalInventoryValue),
    },
    inventory_catalog: allInventory,
    high_risk_items: highRisk,
    recent_waste_top: recentWaste,
    needs_reorder: needsReorder,
    pricing_recommendations: activePricing,
    current_datetime: new Date().toISOString(),
    location: 'Dhaka, Bangladesh',
    currency: 'BDT (৳)'
  };
}

function generateSmartFallbackResponse(message, context, missingKey) {
  const msg = message.toLowerCase();

  const matchedProduct = context.inventory_catalog.find(item =>
    msg.includes(item.name.toLowerCase()) ||
    item.name.toLowerCase().split(/\s+/).some(w => w.length > 3 && msg.includes(w))
  );

  if (matchedProduct) {
    const hours = Math.max(0, Math.round(matchedProduct.days_remaining * 24));
    const status = matchedProduct.days_remaining <= 1 ? 'Critical Risk (Use/Discount Immediately)'
      : matchedProduct.days_remaining <= 2 ? 'Elevated Risk'
      : 'Healthy Window';
    return `**${matchedProduct.name}** (${matchedProduct.category})\n\n` +
      `• **Current Stock:** ${matchedProduct.quantity} ${matchedProduct.unit}\n` +
      `• **Selling Price:** ৳${matchedProduct.normal_price} (Cost: ৳${matchedProduct.cost_price})\n` +
      `• **Time Remaining:** ~${hours}h (${matchedProduct.days_remaining} days)\n` +
      `• **Status:** ${status}\n` +
      `• **Reorder Point:** ${matchedProduct.reorder_point} ${matchedProduct.unit}\n\n` +
      (matchedProduct.days_remaining <= 2
        ? `💡 *Recommendation:* Prioritize this item in kitchen prep (FIFO) or apply a dynamic flash discount.`
        : `✅ Stock window looks healthy.`);
  }

  if (msg.includes('buy') || msg.includes('purchase') || msg.includes('order') || msg.includes('stock')) {
    const reorder = context.needs_reorder;
    if (reorder.length === 0) {
      return `All ${context.summary.total_products} inventory items are currently above their reorder points. Total inventory value is ৳${context.summary.total_inventory_value_bdt.toLocaleString()}.`;
    }
    return `**Procurement Recommendations** (${reorder.length} items at/below reorder point):\n\n` +
      reorder.map(r => `• **${r.name}**: ${r.quantity} ${r.unit} left (reorder point: ${r.reorder_point} ${r.unit})`).join('\n');
  }

  if (msg.includes('waste') || msg.includes('risk') || msg.includes('expire') || msg.includes('spoil')) {
    const items = context.high_risk_items;
    if (items.length === 0) return 'No critical waste risks detected in the next 48 hours.';
    return `**High Waste Risk Items (${items.length} items within 48h):**\n\n` +
      items.slice(0, 6).map(i => `• **${i.name}**: ${i.quantity} ${i.unit} — expires in ${Math.max(0, Math.round(i.days_remaining * 24))}h`).join('\n') +
      `\n\n💡 *Tip:* Visit **Dynamic Pricing** to approve flash discounts on these items.`;
  }

  if (msg.includes('discount') || msg.includes('price') || msg.includes('offer')) {
    const recs = context.pricing_recommendations;
    if (recs.length === 0) {
      return 'No active pricing recommendations yet. Run the AI Pipeline on the **AI Decisions** page to generate fresh dynamic discounts.';
    }
    return `**Current Dynamic Pricing Recommendations:**\n\n` +
      recs.slice(0, 5).map(r => `• **${r.name}**: ${r.discount_pct}% off (৳${r.original_price} → ৳${Math.round(r.recommended_price)}) — *${r.status}*`).join('\n');
  }

  if (msg.includes('first') || msg.includes('fifo') || msg.includes('use')) {
    const items = context.high_risk_items;
    if (items.length === 0) return 'All items are within safe windows. Follow standard FIFO rotation.';
    return `**FIFO Priority Queue (Use These First):**\n\n` +
      items.slice(0, 6).map((i, idx) => `${idx + 1}. **${i.name}** — ${Math.max(0, Math.round(i.days_remaining * 24))}h left (${i.quantity} ${i.unit})`).join('\n');
  }

  if (msg.includes('cause') || msg.includes('why') || msg.includes('reason') || msg.includes('summary') || msg.includes('status')) {
    const waste = context.recent_waste_top;
    return `**Operational Summary:**\n` +
      `• Total Products Tracked: **${context.summary.total_products}**\n` +
      `• Inventory Value: **৳${context.summary.total_inventory_value_bdt.toLocaleString()}**\n` +
      `• High-Risk Items (<48h): **${context.summary.high_risk_count}**\n\n` +
      (waste.length > 0
        ? `**Top Waste Items (7 Days):**\n${waste.slice(0, 5).map(w => `• **${w.name}**: ${w.total_wasted.toFixed(1)} units`).join('\n')}`
        : '');
  }

  const keyHint = missingKey
    ? `\n\n> ⚙️ **Tip for Full AI Mode:** Currently no \`GEMINI_API_KEY\` is configured in \`server/.env\`, so Copilot is running on the local database engine. Add a free Gemini API key from Google AI Studio to unlock open-ended AI answers on any topic.`
    : '';

  return `I'm **WASTELENS AI Copilot**. Right now I'm tracking **${context.summary.total_products} products** worth **৳${context.summary.total_inventory_value_bdt.toLocaleString()}**, with **${context.summary.high_risk_count} high-risk items** expiring within 48 hours.\n\nYou can ask me about specific products (e.g. *"Chicken Breast"*, *"Hilsa Fish"*), what to buy, waste risks, FIFO priority, or dynamic discounts.${keyHint}`;
}
