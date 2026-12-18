import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Bot, Tag, Eye, Globe,
  FlaskConical, Network, MessageSquare, Wifi, WifiOff,
  Leaf, Zap, ShieldCheck, LogOut, Sun, Moon
} from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useState } from 'react';
import DemoRunner from './DemoRunner';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/inventory', icon: Package, label: 'Inventory' },
  { to: '/ai-decisions', icon: Bot, label: 'AI Decisions' },
  { to: '/pricing', icon: Tag, label: 'Dynamic Pricing' },
  { to: '/vision', icon: Eye, label: 'Shelf Vision' },
  { to: '/market', icon: Globe, label: 'Market Intel' },
  { to: '/simulation', icon: FlaskConical, label: 'Simulation Lab' },
  { to: '/architecture', icon: Network, label: 'Architecture' },
  { to: '/copilot', icon: MessageSquare, label: 'AI Copilot' },
];

export default function Layout({ children }) {
  const { events, connected } = useEvents();
  const { isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [demoOpen, setDemoOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--bg-app)' }}>
      {/* Sidebar */}
      <aside
        className="w-64 flex-shrink-0 flex flex-col border-r transition-colors duration-200"
        style={{ backgroundColor: 'var(--bg-sidebar)', borderColor: 'var(--border-theme)' }}
      >
        {/* Logo */}
        <div className="p-5 border-b" style={{ borderColor: 'var(--border-theme)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md shadow-emerald-600/25">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-heading text-base tracking-tight leading-tight">WASTELENS AI</div>
              <div className="text-[11px] text-emerald-500 font-semibold">Kitchen & Waste Intelligence</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3.5 overflow-y-auto space-y-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </NavLink>
          ))}

          {isAdmin && (
            <div className="pt-3 mt-3 border-t" style={{ borderColor: 'var(--border-theme)' }}>
              <div className="px-3.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
                Management
              </div>
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <ShieldCheck className="w-4 h-4 flex-shrink-0 text-emerald-500" />
                Admin Panel
              </NavLink>
            </div>
          )}
        </nav>

        {/* Bottom Status & Action */}
        <div className="p-3.5 border-t space-y-2.5" style={{ borderColor: 'var(--border-theme)' }}>
          <div className="flex items-center justify-between px-3 py-1.5 rounded-xl surface-subtle">
            <div className="flex items-center gap-2">
              {connected
                ? <><Wifi className="w-3.5 h-3.5 text-emerald-500" /><span className="text-xs text-emerald-500 font-medium">Live Stream</span></>
                : <><WifiOff className="w-3.5 h-3.5 text-rose-500" /><span className="text-xs text-rose-500">Reconnecting...</span></>
              }
            </div>
            <span className="text-[11px] text-muted font-mono">{events.length}</span>
          </div>

          <button
            onClick={() => setDemoOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 rounded-xl text-emerald-500 text-xs font-semibold transition-all"
          >
            <Zap className="w-3.5 h-3.5" />
            Run Impact Audit
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Clean Minimal Top bar with Day/Night Toggle & Logout */}
        <header
          className="h-14 flex-shrink-0 border-b backdrop-blur-xl flex items-center justify-end gap-2.5 px-6 transition-colors duration-200"
          style={{ backgroundColor: 'var(--bg-header)', borderColor: 'var(--border-theme)' }}
        >
          <button
            onClick={toggleTheme}
            title={isDark ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            className="px-3.5 py-1.5 rounded-xl surface-subtle hover:opacity-85 text-heading text-xs font-medium flex items-center gap-1.5 transition-all"
          >
            {isDark ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Day Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-500" />
                <span>Night Mode</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="px-3.5 py-1.5 rounded-xl surface-subtle hover:bg-rose-500/15 hover:border-rose-500/30 text-body hover:text-rose-500 text-xs font-medium flex items-center gap-1.5 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </div>
      </main>

      {demoOpen && <DemoRunner onClose={() => setDemoOpen(false)} />}
    </div>
  );
}
