/**
 * WASTELENS Gemini Service
 * Multi-Key Pool with Round-Robin Rotation & Auto-Failover
 * Uses @google/genai models.generateContent API
 */
import { GoogleGenAI } from '@google/genai';

class GeminiKeyPool {
  constructor() {
    this.keys = [];
    this.currentIndex = 0;
    this.clients = new Map();
    this.refreshKeys();
  }

  refreshKeys() {
    const gathered = [];

    if (process.env.GEMINI_API_KEYS) {
      const parts = process.env.GEMINI_API_KEYS.split(/[,\n]+/).map(k => k.trim()).filter(Boolean);
      gathered.push(...parts);
    }

    for (let i = 1; i <= 20; i++) {
      const k = process.env[`GEMINI_API_KEY_${i}`];
      if (k && k.trim()) gathered.push(k.trim());
    }

    if (process.env.GEMINI_API_KEY) {
      const parts = process.env.GEMINI_API_KEY.split(/[,\n]+/).map(k => k.trim()).filter(Boolean);
      gathered.push(...parts);
    }

    // Filter out placeholder values
    this.keys = Array.from(new Set(gathered)).filter(
      k => k && !k.includes('your_gemini_api_key') && k.length > 10
    );

    if (this.keys.length > 0) {
      console.log(`[Gemini Key Pool] Loaded ${this.keys.length} API key(s) with auto-rotation enabled.`);
    }
  }

  hasKeys() {
    return this.keys.length > 0;
  }

  getClientForKey(apiKey) {
    if (!this.clients.has(apiKey)) {
      this.clients.set(apiKey, new GoogleGenAI({ apiKey }));
    }
    return this.clients.get(apiKey);
  }

  async execute(operationName, fn) {
    if (this.keys.length === 0) {
      throw new Error('No Gemini API keys configured');
    }

    let lastError = null;
    const total = this.keys.length;

    for (let attempt = 0; attempt < total; attempt++) {
      const keyIndex = (this.currentIndex + attempt) % total;
      const apiKey = this.keys[keyIndex];
      const client = this.getClientForKey(apiKey);
      const maskedKey = apiKey.substring(0, 6) + '...' + apiKey.substring(apiKey.length - 4);

      try {
        const result = await fn(client, keyIndex);
        this.currentIndex = (keyIndex + 1) % total;
        return result;
      } catch (err) {
        lastError = err;
        console.warn(`⚠️ [Gemini Key Pool] ${operationName} failed on Key #${keyIndex + 1} (${maskedKey}): ${err.message}`);
      }
    }

    throw lastError;
  }
}

export const keyPool = new GeminiKeyPool();

export const MODEL = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';

/**
 * Get AI explanation for a pricing decision
 */
export async function getGeminiExplanation(context) {
  if (!keyPool.hasKeys()) return null;

  const prompt = `You are WASTELENS AI, a food waste prevention system for a Bangladesh restaurant.

Provide a concise, professional pricing recommendation explanation (2-3 sentences) for this situation:

Product: ${context.product}
Current Stock: ${context.quantity} units
Expected Demand: ${context.demand} units  
Hours Until Expiry: ${Math.round(context.daysRemaining * 24)}h
Waste Risk: ${Math.round(context.wasteRisk * 100)}%
Recommended Discount: ${context.discount}%
Price: ৳${context.originalPrice} → ৳${Math.round(context.newPrice)}

Explain why this discount is recommended. Be specific, data-driven, and concise. No headers, just 2-3 sentences.`;

  try {
    return await keyPool.execute('PricingExplanation', async (client) => {
      const response = await client.models.generateContent({
        model: MODEL,
        contents: prompt,
      });
      return response.text;
    });
  } catch (e) {
    console.error('[Gemini] All keys failed for pricing explanation:', e.message);
    return null;
  }
}

/**
 * RAG synthesis — combine retrieved context with Gemini reasoning
 */
export async function getGeminiRAGSynthesis(query, context) {
  if (!keyPool.hasKeys()) throw new Error('Gemini API not available');

  const prompt = `You are the WASTELENS Market Intelligence Agent for a Bangladesh restaurant.

Using the following retrieved market knowledge context (and clearly noting if any part goes beyond the retrieved documents), answer the user query concisely and practically.

MARKET KNOWLEDGE CONTEXT:
${context || 'No specific documents matched.'}

USER QUERY: ${query}

Provide a structured, actionable response. Use ৳ for prices. Reference specific data from the context where available.`;

  return await keyPool.execute('RAGSynthesis', async (client) => {
    const response = await client.models.generateContent({
      model: MODEL,
      contents: prompt,
    });
    return response.text;
  });
}

/**
 * Agent reasoning — used by orchestrator for decision summaries
 */
export async function getAgentReasoning(agentName, agentInputs) {
  if (!keyPool.hasKeys()) return null;

  const prompt = `You are the WASTELENS ${agentName} for a Bangladesh restaurant inventory system.

Analyze the following data and provide a structured decision with reasoning:

${JSON.stringify(agentInputs, null, 2)}

Respond in JSON format:
{
  "decision": "BUY | DO_NOT_BUY | DISCOUNT | MONITOR | ACTION_REQUIRED",
  "confidence": 0.0-1.0,
  "reasoning": "2-3 sentence explanation",
  "key_factors": ["factor1", "factor2"],
  "recommended_action": "specific action to take",
  "expected_impact": "expected outcome"
}`;

  try {
    return await keyPool.execute(`AgentReasoning(${agentName})`, async (client) => {
      const response = await client.models.generateContent({
        model: MODEL,
        contents: prompt,
      });

      const text = response.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return { decision: 'MONITOR', reasoning: text, confidence: 0.7 };
    });
  } catch (e) {
    console.error(`[Gemini] All keys failed for agent reasoning (${agentName}):`, e.message);
    return null;
  }
}

/**
 * Vision analysis — analyze shelf image for inventory
 */
export async function analyzeImageWithGemini(imageBase64, mimeType) {
  if (!keyPool.hasKeys()) throw new Error('Gemini API not available');

  const prompt = `You are WASTELENS Vision AI analyzing a food store/restaurant shelf image.

Identify all visible food items and estimate their quantities. Return ONLY valid JSON in this exact format:
{
  "items": [
    {
      "item": "product name",
      "estimated_quantity": number,
      "unit": "kg|pcs|L|dozen",
      "confidence": 0.0-1.0,
      "condition": "good|fair|poor",
      "category": "Protein|Vegetable|Fruit|Dairy|Grain|Bakery|Ready Food|Other",
      "notes": "any relevant observation"
    }
  ],
  "shelf_condition": "well-stocked|adequate|low-stock|empty",
  "low_stock_areas": ["description of empty/low areas"],
  "general_observations": "overall shelf state",
  "ai_confidence": 0.0-1.0
}

Be conservative with estimates. Flag uncertain items with low confidence.`;

  return await keyPool.execute('ShelfVision', async (client) => {
    const response = await client.models.generateContent({
      model: MODEL,
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            { inlineData: { data: imageBase64, mimeType } },
          ],
        },
      ],
    });

    const text = response.text || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Could not parse vision response');
  });
}

/**
 * AI Copilot — full conversational assistant with live app context + multi-turn history
 */
export async function runCopilotTurn(message, context, history = []) {
  if (!keyPool.hasKeys()) throw new Error('Gemini API not available');

  const systemInstruction = `You are WASTELENS AI Copilot, an intelligent, versatile AI assistant for restaurant operations, food waste prevention, inventory management, and business strategy (based in Dhaka, Bangladesh).

LIVE APPLICATION DATA SNAPSHOT:
${JSON.stringify(context, null, 2)}

Capabilities & Guidelines:
- Answer ANY question the user asks naturally, accurately, and thoroughly—like a real AI assistant.
- When the question relates to inventory, waste risk, pricing, purchasing, sales, or local market intel, ground your answer in the live application data above and cite exact product names, quantities, hours remaining, and prices in ৳.
- You can also help with recipe ideas for surplus/expiring ingredients, Bangla or English explanations, cost/margin calculations, operational SOPs, food safety, marketing copy for flash discounts, and general questions.
- Keep responses clear, well-structured, and actionable.`;

  const contents = [];
  if (Array.isArray(history)) {
    for (const turn of history.slice(-10)) {
      if (!turn?.text) continue;
      contents.push({
        role: turn.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(turn.text) }],
      });
    }
  }
  contents.push({
    role: 'user',
    parts: [{ text: message }],
  });

  return await keyPool.execute('CopilotTurn', async (client) => {
    const response = await client.models.generateContent({
      model: MODEL,
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });
    return {
      text: response.text,
      model: MODEL,
    };
  });
}
