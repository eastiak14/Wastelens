import { useState, useRef, useEffect } from 'react';
import { api } from '../services/api';
import {
  MessageSquare, Send, Bot, User, Loader, Sparkles,
  RefreshCw, Lightbulb, AlertTriangle, Package, TrendingDown, Tag
} from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  { icon: Package, text: 'What should I buy today?', color: 'text-emerald-500' },
  { icon: AlertTriangle, text: 'Which products are at highest waste risk?', color: 'text-rose-500' },
  { icon: Tag, text: 'Why did AI recommend a discount on Chicken Sandwich?', color: 'text-amber-500' },
  { icon: TrendingDown, text: 'Which inventory should I use first?', color: 'text-sky-500' },
  { icon: Lightbulb, text: 'Suggest a quick recipe using items expiring soon', color: 'text-violet-500' },
  { icon: Sparkles, text: 'How can I reduce kitchen waste by 30% this week?', color: 'text-teal-500' },
];

function ChatMessage({ msg }) {
  const isUser = msg.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''} animate-fade-in`}>
      <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center ${
        isUser
          ? 'bg-blue-500/20 border border-blue-500/30'
          : 'bg-emerald-500/20 border border-emerald-500/30'
      }`}>
        {isUser
          ? <User className="w-4 h-4 text-sky-500" />
          : <Bot className="w-4 h-4 text-emerald-500" />
        }
      </div>

      <div className={`max-w-[82%] space-y-1 ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={`text-[11px] font-medium flex items-center gap-2 ${isUser ? 'text-sky-500' : 'text-emerald-500'}`}>
          <span>{isUser ? 'You' : 'WASTELENS Copilot'}</span>
          {!isUser && msg.powered_by && (
            <span className="text-[10px] text-muted font-mono surface-subtle px-2 py-0.5 rounded-full border border-theme">
              {msg.ai_mode === 'gemini' ? `✦ ${msg.powered_by}` : '⚡ Live DB Engine'}
            </span>
          )}
        </div>

        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
          isUser
            ? 'bg-blue-600/20 border border-blue-500/25 text-heading'
            : 'surface-subtle border border-theme text-heading'
        }`}>
          {msg.loading
            ? <span className="flex items-center gap-2 text-muted">
                <Loader className="w-3.5 h-3.5 animate-spin text-emerald-500" />
                Thinking...
              </span>
            : msg.text
          }
        </div>

        {!isUser && msg.data_note && (
          <div className="text-[10px] text-muted font-mono px-1">{msg.data_note}</div>
        )}
      </div>
    </div>
  );
}

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: `Hello! I'm **WASTELENS AI Copilot** — your intelligent operations & food waste assistant.\n\nI have live access to your inventory, expiry timelines, waste records, and pricing recommendations, and I can answer **any question** you ask:\n• 🛒 Purchasing, stock levels & supplier planning\n• ⚠️ Expiry risk & FIFO kitchen prioritization\n• 🍳 Recipe & menu ideas for surplus ingredients\n• 💰 Dynamic discount strategy & margin math\n• 🌐 General restaurant operations & market advice\n\nAsk me anything!`,
  powered_by: null,
  data_note: 'Connected to live inventory & Gemini AI'
};

export default function AICopilot() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(text = input.trim()) {
    if (!text || loading) return;

    const history = messages
      .filter(m => !m.loading && m.id !== 'welcome' && m.id !== 'welcome-new')
      .map(m => ({ role: m.role, text: m.text }));

    const userMsg = { id: Date.now(), role: 'user', text };
    const loadingMsg = { id: Date.now() + 1, role: 'assistant', text: '', loading: true };

    setMessages(prev => [...prev, userMsg, loadingMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.chatCopilot(text, history);

      setMessages(prev =>
        prev.map(m =>
          m.id === loadingMsg.id
            ? {
                ...m,
                loading: false,
                text: res.response || 'I encountered an issue. Please try again.',
                powered_by: res.powered_by,
                ai_mode: res.ai_mode,
                data_note: res.data_note
              }
            : m
        )
      );
    } catch (err) {
      setMessages(prev =>
        prev.map(m =>
          m.id === loadingMsg.id
            ? { ...m, loading: false, text: `Error: ${err.message}. Please check if the backend server is running.` }
            : m
        )
      );
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function clearConversation() {
    setMessages([{
      id: 'welcome-new',
      role: 'assistant',
      text: 'Conversation cleared. Ask me anything about your inventory, operations, or strategy!',
      powered_by: null,
    }]);
  }

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-8.5rem)] animate-fade-in">
      <div className="flex items-center justify-between mb-5 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-heading flex items-center gap-2.5">
            <MessageSquare className="w-7 h-7 text-emerald-500" />
            AI Copilot
          </h1>
          <p className="text-muted text-sm mt-1">
            Ask anything — grounded in live inventory, expiry timelines, and Gemini AI.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="status-pill">✦ Conversational AI</span>
          <button onClick={clearConversation} className="btn-secondary flex items-center gap-1.5 text-xs">
            <RefreshCw className="w-3.5 h-3.5" /> New Chat
          </button>
        </div>
      </div>

      <div className="flex gap-5 flex-1 min-h-0">
        <div className="hidden lg:flex flex-col w-60 flex-shrink-0 gap-2.5">
          <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            Quick Prompts
          </div>
          {SUGGESTED_QUESTIONS.map(({ icon: Icon, text, color }, i) => (
            <button
              key={i}
              onClick={() => sendMessage(text)}
              disabled={loading}
              className="text-left p-3 surface-subtle border border-theme hover:border-emerald-500/30 hover:surface-subtle rounded-xl text-xs text-body hover:text-heading transition-all disabled:opacity-50 flex items-start gap-2.5"
            >
              <Icon className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${color}`} />
              {text}
            </button>
          ))}

          <div className="mt-auto p-3.5 bg-emerald-500/5 border border-emerald-500/15 rounded-xl text-[11px] text-muted leading-relaxed">
            <div className="text-emerald-500 font-semibold mb-1">Full Context + Open AI</div>
            Copilot combines real-time stock, expiry hours, and pricing data with multi-turn Gemini reasoning.
          </div>
        </div>

        <div className="flex-1 flex flex-col min-h-0 card p-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} msg={msg} />
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="lg:hidden flex gap-2 overflow-x-auto px-4 py-2 border-t border-theme">
            {SUGGESTED_QUESTIONS.slice(0, 3).map(({ text }, i) => (
              <button
                key={i}
                onClick={() => sendMessage(text)}
                disabled={loading}
                className="text-xs whitespace-nowrap px-3 py-1.5 surface-subtle border border-theme rounded-full text-body hover:text-heading transition-colors disabled:opacity-50"
              >
                {text}
              </button>
            ))}
          </div>

          <div className="flex-shrink-0 p-4 border-t border-theme surface-subtle flex gap-3 items-center">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask anything — inventory, recipes, pricing, market trends, or general questions..."
              disabled={loading}
              className="flex-1 surface-subtle border border-theme rounded-xl px-4 py-2.5 text-sm text-heading placeholder-gray-500 focus:outline-none focus:border-emerald-500 disabled:opacity-60 transition-colors"
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className="w-10 h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-all flex-shrink-0"
            >
              {loading
                ? <Loader className="w-4 h-4 text-heading animate-spin" />
                : <Send className="w-4 h-4 text-heading" />
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
