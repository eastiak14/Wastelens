import { useEvents } from '../context/EventContext';

const severity = {
  info: 'text-sky-500',
  warning: 'text-amber-500',
  danger: 'text-rose-500',
  success: 'text-emerald-500',
};

const typeIcon = {
  pos_sale: '🛒',
  inventory_update: '📦',
  expiry_alert: '⏰',
  market_update: '📈',
  ai_recommendation: '🤖',
  connected: '🟢',
  heartbeat: '💓',
};

export default function LiveEventFeed({ maxItems = 10 }) {
  const { events, connected } = useEvents();
  const visible = events.slice(0, maxItems);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
        <span className="text-xs text-muted font-medium">{connected ? 'Connected' : 'Reconnecting...'}</span>
        <span className="text-[10px] text-emerald-500 ml-auto font-mono font-semibold">Live Stream</span>
      </div>

      {visible.length === 0 && (
        <div className="text-center text-muted text-sm py-6">
          Waiting for events...
        </div>
      )}

      <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
        {visible.map((e, i) => (
          <div key={e.id || i} className={`flex items-start gap-2.5 text-xs p-2.5 rounded-xl surface-subtle ${i === 0 ? 'animate-slide-in' : ''}`}>
            <span className="flex-shrink-0">{typeIcon[e.type] || '📌'}</span>
            <div className="flex-1 min-w-0">
              <div className={`truncate font-medium ${severity[e.severity] || 'text-body'}`}>
                {e.message}
              </div>
              <div className="text-[10px] text-muted">
                {new Date(e.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
