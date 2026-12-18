/**
 * WASTELENS RAG Service
 * Keyword/BM25-inspired retrieval from local market knowledge base + Gemini synthesis
 */
import { getDb } from '../db/database.js';
import { getGeminiRAGSynthesis, keyPool } from './geminiService.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Retrieve relevant documents from knowledge base
 */
export function retrieveDocuments(query, category = null, topK = 5) {
  const db = getDb();

  let sql = 'SELECT * FROM market_knowledge';
  const params = [];

  if (category) {
    sql += ' WHERE category = ?';
    params.push(category);
  }

  const allDocs = db.prepare(sql).all(...params);
  if (allDocs.length === 0) return [];

  const queryTerms = query
    .toLowerCase()
    .split(/\s+/)
    .map(t => t.replace(/[^\w]/g, ''))
    .filter(t => t.length > 2);

  const scored = allDocs.map(doc => {
    const text = `${doc.title} ${doc.content} ${doc.category}`.toLowerCase();
    let score = 0;

    for (const term of queryTerms) {
      const safeTerm = escapeRegex(term);
      const matches = (text.match(new RegExp(safeTerm, 'g')) || []).length;
      score += matches;

      if (doc.title.toLowerCase().includes(term)) score += 3;
      if (doc.category.toLowerCase().includes(term)) score += 2;
    }

    return { ...doc, relevance_score: score };
  });

  const matched = scored
    .filter(d => d.relevance_score > 0)
    .sort((a, b) => b.relevance_score - a.relevance_score)
    .slice(0, topK);

  if (matched.length === 0) {
    return scored.slice(0, Math.min(3, topK)).map(d => ({ ...d, relevance_score: 1 }));
  }

  return matched;
}

/**
 * Full RAG pipeline: retrieve + synthesize
 */
export async function queryRAG(query, category = null) {
  const retrieved = retrieveDocuments(query, category);

  const context = retrieved.map(d =>
    `[${d.category.toUpperCase()}] ${d.title}:\n${d.content}`
  ).join('\n\n---\n\n');

  let synthesis = getFallbackSynthesis(query, retrieved);
  let usedGemini = false;

  if (keyPool.hasKeys()) {
    try {
      synthesis = await getGeminiRAGSynthesis(query, context);
      usedGemini = true;
    } catch (e) {
      console.warn('[RAG] Gemini synthesis unavailable, using grounded summary:', e.message);
    }
  }

  return {
    query,
    retrieved_documents: retrieved.map(d => ({
      id: d.id,
      category: d.category,
      title: d.title,
      relevance_score: d.relevance_score,
      excerpt: d.content.length > 220 ? d.content.substring(0, 220) + '...' : d.content,
      source: d.source
    })),
    retrieved_count: retrieved.length,
    synthesis,
    ai_powered: usedGemini,
    pipeline: usedGemini ? 'retrieval → context_assembly → gemini_synthesis' : 'retrieval → grounded_summary',
    data_note: 'Bangladesh Market Knowledge Base'
  };
}

function getFallbackSynthesis(query, docs) {
  if (docs.length === 0) {
    return `No market intelligence entries matched "${query}". Try switching the category filter or adding a new market knowledge entry.`;
  }

  const summaries = docs.slice(0, 2).map(d => `**${d.title}**\n${d.content}`).join('\n\n---\n\n');
  return `${summaries}\n\n*Retrieved ${docs.length} relevant document(s) from the local market knowledge base.*`;
}
