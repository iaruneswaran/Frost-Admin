import { useState, type ReactNode } from 'react';
import { Mic, Plus, Search, X } from 'lucide-react';
import connectedCeoLogo from '../assets/Connected CEO LOGO.svg';
import type { DashboardMode, MenuKey } from '../types';

export interface CoachSidebarProject {
  id: string;
  title: string;
}

interface SidebarProps {
  mode: DashboardMode;
  activeMenu: MenuKey;
  onSelect: (menu: MenuKey) => void;
  coachProjects?: CoachSidebarProject[];
  selectedCoachProjectId?: string | null;
  onSelectCoachProject?: (projectId: string | null) => void;
  onAskAboutProject?: () => void;
  onNewChat?: () => void;
}

function FilledUsersIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="nav-icon"
    >
      <path d="M8 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6.25.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM2.5 15.25C2.5 12.9 4.75 11.25 8 11.25s5.5 1.65 5.5 4v1a.75.75 0 0 1-.75.75h-9.5a.75.75 0 0 1-.75-.75v-1Zm12.42 1.75h2.08a.5.5 0 0 0 .5-.5v-.75c0-1.85-1.56-3.25-3.92-3.45.86.79 1.34 1.85 1.34 3.05V17Z" />
    </svg>
  );
}

function FilledBriefcaseIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="nav-icon"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.5 3A1.5 1.5 0 0 0 6 4.5V6H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2V4.5A1.5 1.5 0 0 0 12.5 3h-5Zm0 3V4.5h5V6h-5Zm1 4.25a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1-.75-.75Z"
      />
    </svg>
  );
}

function FilledPlansIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="nav-icon"
    >
      <rect x="2.75" y="2.75" width="6.25" height="6.25" rx="1.5" />
      <rect x="11" y="2.75" width="6.25" height="6.25" rx="1.5" />
      <rect x="2.75" y="11" width="6.25" height="6.25" rx="1.5" />
      <rect x="11" y="11" width="6.25" height="6.25" rx="1.5" />
    </svg>
  );
}

function FilledBotIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="nav-icon"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 2.25a.75.75 0 0 1 .75.75v1.5h3A2.75 2.75 0 0 1 16.5 7.25v6a2.75 2.75 0 0 1-2.75 2.75h-7.5A2.75 2.75 0 0 1 3.5 13.25v-6A2.75 2.75 0 0 1 6.25 4.5h3V3a.75.75 0 0 1 .75-.75ZM7.25 10.5a1.15 1.15 0 1 0 0-2.3 1.15 1.15 0 0 0 0 2.3Zm5.5 0a1.15 1.15 0 1 0 0-2.3 1.15 1.15 0 0 0 0 2.3ZM7.5 12.75a.75.75 0 0 0 0 1.5h5a.75.75 0 0 0 0-1.5h-5Z"
      />
    </svg>
  );
}

function FilledBuildingIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="nav-icon"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.5 2.5A1.5 1.5 0 0 0 3 4v13a.5.5 0 0 0 .5.5h5v-3.25a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v3.25h5a.5.5 0 0 0 .5-.5V8a1.5 1.5 0 0 0-1.5-1.5H13V4a1.5 1.5 0 0 0-1.5-1.5h-7Zm1.75 3.25h1.5v1.5h-1.5v-1.5Zm3.5 0h1.5v1.5h-1.5v-1.5Zm-3.5 3.5h1.5v1.5h-1.5v-1.5Zm3.5 0h1.5v1.5h-1.5v-1.5Zm3.5 0h1.5v1.5h-1.5v-1.5Zm0 3.5h1.5v1.5h-1.5v-1.5Z"
      />
    </svg>
  );
}

function FilledUserCheckIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="nav-icon"
    >
      <path d="M8.5 9.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Zm-6 5.75c0-2.45 2.5-4.25 6-4.25s6 1.8 6 4.25v1a.75.75 0 0 1-.75.75H3.25a.75.75 0 0 1-.75-.75v-1Z" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17.53 7.47a.75.75 0 0 1 0 1.06l-2.75 2.75a.75.75 0 0 1-1.06 0l-1.25-1.25a.75.75 0 1 1 1.06-1.06l.72.72 2.22-2.22a.75.75 0 0 1 1.06 0Z"
      />
    </svg>
  );
}

function FilledMessageIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="nav-icon"
    >
      <path d="M3.5 4.25A2.25 2.25 0 0 1 5.75 2h8.5A2.25 2.25 0 0 1 16.5 4.25v7.5A2.25 2.25 0 0 1 14.25 14H8.62l-3.44 2.75A.75.75 0 0 1 4 16.17V14a2.25 2.25 0 0 1-.5-1.42V4.25Z" />
    </svg>
  );
}

function FilledLoginIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="nav-icon"
    >
      <path d="M10.5 3a1.5 1.5 0 0 0-1.5 1.5v1a.75.75 0 0 0 1.5 0v-1h5v11h-5v-1a.75.75 0 0 0-1.5 0v1A1.5 1.5 0 0 0 10.5 17h5A1.5 1.5 0 0 0 17 15.5v-11A1.5 1.5 0 0 0 15.5 3h-5Z" />
      <path d="M9.47 6.47a.75.75 0 0 1 1.06 0l3 3a.75.75 0 0 1 0 1.06l-3 3a.75.75 0 1 1-1.06-1.06l1.72-1.72H3.75a.75.75 0 0 1 0-1.5h7.44L9.47 7.53a.75.75 0 0 1 0-1.06Z" />
    </svg>
  );
}

const ADMIN_MENU_ITEMS: Array<{
  key: MenuKey;
  label: string;
  renderIcon: () => ReactNode;
}> = [
  {
    key: 'organization-request',
    label: 'Organization Request',
    renderIcon: () => <FilledUsersIcon />,
  },
  {
    key: 'growth-coaches',
    label: 'Growth Coaches',
    renderIcon: () => <FilledBriefcaseIcon />,
  },
  {
    key: 'plans',
    label: 'Plans',
    renderIcon: () => <FilledPlansIcon />,
  },
  {
    key: 'agents',
    label: 'Agents',
    renderIcon: () => <FilledBotIcon />,
  },
  {
    key: 'organizations',
    label: 'Organizations',
    renderIcon: () => <FilledBuildingIcon />,
  },
  {
    key: 'active-members',
    label: 'Active Members',
    renderIcon: () => <FilledUserCheckIcon />,
  },
];

export function Sidebar({
  mode,
  activeMenu,
  onSelect,
  coachProjects = [],
  selectedCoachProjectId = null,
  onSelectCoachProject,
  onAskAboutProject,
  onNewChat,
}: SidebarProps) {
  const [projectSearchOpen, setProjectSearchOpen] = useState(false);
  const [projectSearchQuery, setProjectSearchQuery] = useState('');

  if (mode === 'coach') {
    const isConversationPage = selectedCoachProjectId !== null;
    const normalizedProjectQuery = projectSearchQuery.trim().toLowerCase();
    const visibleCoachProjects =
      isConversationPage && projectSearchOpen && normalizedProjectQuery
        ? coachProjects.filter((project) =>
            project.title.toLowerCase().includes(normalizedProjectQuery),
          )
        : coachProjects;

    return (
      <aside className="sidebar" aria-label="Coach navigation">
        <div className="sidebar-header">
          <img
            src={connectedCeoLogo}
            alt="Connected CEO"
            className="sidebar-logo"
          />
        </div>

        <nav className="sidebar-nav">
          {isConversationPage ? (
            <div className="sidebar-coach-controls">
              <div className="sidebar-coach-quick-row">
                {projectSearchOpen ? (
                  <div className="sidebar-expanded-search">
                    <Search
                      size={14}
                      strokeWidth={1.75}
                      className="sidebar-expanded-search-icon"
                    />
                    <input
                      type="text"
                      value={projectSearchQuery}
                      autoFocus
                      onChange={(event) =>
                        setProjectSearchQuery(event.target.value)
                      }
                      onKeyDown={(event) => {
                        if (event.key === 'Escape') {
                          setProjectSearchQuery('');
                          setProjectSearchOpen(false);
                        }
                      }}
                      placeholder="Search chats..."
                      className="sidebar-expanded-search-input"
                      aria-label="Search chats"
                    />
                    <button
                      type="button"
                      className="sidebar-expanded-search-close"
                      onClick={() => {
                        setProjectSearchQuery('');
                        setProjectSearchOpen(false);
                      }}
                      aria-label="Close search"
                      title="Close search"
                    >
                      <X size={14} strokeWidth={1.85} />
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      className="sidebar-ask-btn"
                      onClick={() => onAskAboutProject?.()}
                    >
                      <span className="sidebar-ask-mic-circle" aria-hidden="true">
                        <Mic size={13} strokeWidth={2} />
                      </span>
                      <span className="sidebar-ask-label">Ask about project</span>
                    </button>

                    <button
                      type="button"
                      className="sidebar-search-btn"
                      onClick={() => setProjectSearchOpen(true)}
                      aria-label="Search chats"
                      aria-expanded={projectSearchOpen}
                      title="Search chats"
                    >
                      <Search size={15} strokeWidth={1.75} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="nav-item active"
              onClick={() => onSelectCoachProject?.(null)}
              aria-current="page"
            >
              <FilledMessageIcon />
              <span className="nav-label">Requests</span>
            </button>
          )}

          {isConversationPage && coachProjects.length > 0 && (
            <div className="sidebar-projects-section">
              <div className="sidebar-projects-header">
                <span className="sidebar-chats-label">Chats</span>
                <button
                  type="button"
                  className="sidebar-chats-add-btn"
                  onClick={() => onNewChat?.()}
                  aria-label="New chat"
                  title="New chat"
                >
                  <Plus size={15} strokeWidth={1.75} />
                </button>
              </div>

              <div className="sidebar-projects-list">
                {visibleCoachProjects.map((project) => {
                  const isActive = selectedCoachProjectId === project.id;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      className={`sidebar-project-item ${isActive ? 'active' : ''}`}
                      onClick={() => onSelectCoachProject?.(project.id)}
                      title={project.title}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="sidebar-project-title">
                        {project.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </nav>
      </aside>
    );
  }

  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="sidebar-header">
        <img
          src={connectedCeoLogo}
          alt="Connected CEO"
          className="sidebar-logo"
        />
      </div>

      <nav className="sidebar-nav">
        {ADMIN_MENU_ITEMS.map(({ key, label, renderIcon }) => {
          const isActive = activeMenu === key;
          return (
            <button
              key={key}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelect(key)}
              aria-current={isActive ? 'page' : undefined}
            >
              {renderIcon()}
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
          <FilledLoginIcon />
          <span className="nav-label">Coach Login</span>
        </a>
      </div>
    </aside>
  );
}
