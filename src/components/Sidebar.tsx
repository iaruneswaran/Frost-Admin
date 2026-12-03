import {
  Bot,
  Briefcase,
  Building2,
  Layers,
  LogIn,
  MessageSquare,
  Users,
} from 'lucide-react';
import frostAtlasLogo from '../assets/frost-atlas-Dmpxp6zQ.svg';
import type { DashboardMode, MenuKey } from '../types';

interface SidebarProps {
  mode: DashboardMode;
  activeMenu: MenuKey;
  onSelect: (menu: MenuKey) => void;
}

const ADMIN_MENU_ITEMS: Array<{
  key: MenuKey;
  label: string;
  icon: typeof Users;
}> = [
  { key: 'members-request', label: 'Members Request', icon: Users },
  { key: 'growth-coaches', label: 'Growth Coaches', icon: Briefcase },
  { key: 'plans', label: 'Plans', icon: Layers },
  { key: 'agents', label: 'Agents', icon: Bot },
  { key: 'organizations', label: 'Organizations', icon: Building2 },
];

export function Sidebar({ mode, activeMenu, onSelect }: SidebarProps) {
  if (mode === 'coach') {
    return (
      <aside className="sidebar" aria-label="Coach navigation">
        <div className="sidebar-header">
          <img
            src={frostAtlasLogo}
            alt="Frost Atlas"
            className="sidebar-logo"
          />
        </div>

        <nav className="sidebar-nav">
          <button
            type="button"
            className="nav-item active"
            aria-current="page"
          >
            <MessageSquare size={16} strokeWidth={1.6} />
            <span className="nav-label">Requests</span>
          </button>
        </nav>
      </aside>
    );
  }

  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="sidebar-header">
        <img
          src={frostAtlasLogo}
          alt="Frost Atlas"
          className="sidebar-logo"
        />
      </div>

      <nav className="sidebar-nav">
        {ADMIN_MENU_ITEMS.map(({ key, label, icon: Icon }) => {
          const isActive = activeMenu === key;
          return (
            <button
              key={key}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelect(key)}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={16} strokeWidth={1.6} />
              <span className="nav-label">{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <a
          href="/coach-login"
          target="_blank"
          rel="noopener noreferrer"
          className="nav-item"
        >
          <LogIn size={16} strokeWidth={1.6} />
          <span className="nav-label">Coach Login</span>
        </a>
      </div>
    </aside>
  );
}
