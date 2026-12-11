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

function FilledUsersIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 transition-colors duration-150 ${
        active
          ? 'text-[#0b66e4]'
          : 'text-[#94a0b2] group-hover/nav:text-[#64748b]'
      }`}
    >
      <path d="M8 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm6.25.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM2.5 15.25C2.5 12.9 4.75 11.25 8 11.25s5.5 1.65 5.5 4v1a.75.75 0 0 1-.75.75h-9.5a.75.75 0 0 1-.75-.75v-1Zm12.42 1.75h2.08a.5.5 0 0 0 .5-.5v-.75c0-1.85-1.56-3.25-3.92-3.45.86.79 1.34 1.85 1.34 3.05V17Z" />
    </svg>
  );
}

function FilledBriefcaseIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 transition-colors duration-150 ${
        active
          ? 'text-[#0b66e4]'
          : 'text-[#94a0b2] group-hover/nav:text-[#64748b]'
      }`}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.5 3A1.5 1.5 0 0 0 6 4.5V6H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2V4.5A1.5 1.5 0 0 0 12.5 3h-5Zm0 3V4.5h5V6h-5Zm1 4.25a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1-.75-.75Z"
      />
    </svg>
  );
}

function FilledPlansIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 transition-colors duration-150 ${
        active
          ? 'text-[#0b66e4]'
          : 'text-[#94a0b2] group-hover/nav:text-[#64748b]'
      }`}
    >
      <rect x="2.75" y="2.75" width="6.25" height="6.25" rx="1.5" />
      <rect x="11" y="2.75" width="6.25" height="6.25" rx="1.5" />
      <rect x="2.75" y="11" width="6.25" height="6.25" rx="1.5" />
      <rect x="11" y="11" width="6.25" height="6.25" rx="1.5" />
    </svg>
  );
}

function FilledBotIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 transition-colors duration-150 ${
        active
          ? 'text-[#0b66e4]'
          : 'text-[#94a0b2] group-hover/nav:text-[#64748b]'
      }`}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10 2.25a.75.75 0 0 1 .75.75v1.5h3A2.75 2.75 0 0 1 16.5 7.25v6a2.75 2.75 0 0 1-2.75 2.75h-7.5A2.75 2.75 0 0 1 3.5 13.25v-6A2.75 2.75 0 0 1 6.25 4.5h3V3a.75.75 0 0 1 .75-.75ZM7.25 10.5a1.15 1.15 0 1 0 0-2.3 1.15 1.15 0 0 0 0 2.3Zm5.5 0a1.15 1.15 0 1 0 0-2.3 1.15 1.15 0 0 0 0 2.3ZM7.5 12.75a.75.75 0 0 0 0 1.5h5a.75.75 0 0 0 0-1.5h-5Z"
      />
    </svg>
  );
}

function FilledChartIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 transition-colors duration-150 ${
        active
          ? 'text-[#0b66e4]'
          : 'text-[#94a0b2] group-hover/nav:text-[#64748b]'
      }`}
    >
      <rect x="2.75" y="10.5" width="3.5" height="6.75" rx="1.1" />
      <rect x="8.25" y="6.25" width="3.5" height="11" rx="1.1" />
      <rect x="13.75" y="2.75" width="3.5" height="14.5" rx="1.1" />
    </svg>
  );
}

function FilledToolsIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 transition-colors duration-150 ${
        active
          ? 'text-[#0b66e4]'
          : 'text-[#94a0b2] group-hover/nav:text-[#64748b]'
      }`}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.5 2.75a3.75 3.75 0 0 0-3.57 4.88L4.04 14.52a1.75 1.75 0 1 0 2.47 2.47l6.89-6.89A3.75 3.75 0 1 0 14.5 2.75Zm-1.15 3.75a1.5 1.5 0 0 1 2.1-1.37l-1.1 1.1a.75.75 0 0 0 1.06 1.06l1.1-1.1a1.5 1.5 0 0 1-3.16.31Z"
      />
    </svg>
  );
}

function FilledBuildingIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 transition-colors duration-150 ${
        active
          ? 'text-[#0b66e4]'
          : 'text-[#94a0b2] group-hover/nav:text-[#64748b]'
      }`}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.5 2.5A1.5 1.5 0 0 0 3 4v13a.5.5 0 0 0 .5.5h5v-3.25a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v3.25h5a.5.5 0 0 0 .5-.5V8a1.5 1.5 0 0 0-1.5-1.5H13V4a1.5 1.5 0 0 0-1.5-1.5h-7Zm1.75 3.25h1.5v1.5h-1.5v-1.5Zm3.5 0h1.5v1.5h-1.5v-1.5Zm-3.5 3.5h1.5v1.5h-1.5v-1.5Zm3.5 0h1.5v1.5h-1.5v-1.5Zm3.5 0h1.5v1.5h-1.5v-1.5Zm0 3.5h1.5v1.5h-1.5v-1.5Z"
      />
    </svg>
  );
}

function FilledUserCheckIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 transition-colors duration-150 ${
        active
          ? 'text-[#0b66e4]'
          : 'text-[#94a0b2] group-hover/nav:text-[#64748b]'
      }`}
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

function FilledMessageIcon({ active = false }: { active?: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 transition-colors duration-150 ${
        active
          ? 'text-[#0b66e4]'
          : 'text-[#94a0b2] group-hover/nav:text-[#64748b]'
      }`}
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
      className="shrink-0 text-[#94a0b2] transition-colors duration-150 group-hover/nav:text-[#64748b]"
    >
      <path d="M10.5 3a1.5 1.5 0 0 0-1.5 1.5v1a.75.75 0 0 0 1.5 0v-1h5v11h-5v-1a.75.75 0 0 0-1.5 0v1A1.5 1.5 0 0 0 10.5 17h5A1.5 1.5 0 0 0 17 15.5v-11A1.5 1.5 0 0 0 15.5 3h-5Z" />
      <path d="M9.47 6.47a.75.75 0 0 1 1.06 0l3 3a.75.75 0 0 1 0 1.06l-3 3a.75.75 0 1 1-1.06-1.06l1.72-1.72H3.75a.75.75 0 0 1 0-1.5h7.44L9.47 7.53a.75.75 0 0 1 0-1.06Z" />
    </svg>
  );
}

const ADMIN_MENU_ITEMS: Array<{
  key: MenuKey;
  label: string;
  renderIcon: (active: boolean) => ReactNode;
}> = [
  {
    key: 'organization-request',
    label: 'Organization Request',
    renderIcon: (active) => <FilledUsersIcon active={active} />,
  },
  {
    key: 'growth-coaches',
    label: 'Growth Coaches',
    renderIcon: (active) => <FilledBriefcaseIcon active={active} />,
  },
  {
    key: 'plans',
    label: 'Plans',
    renderIcon: (active) => <FilledPlansIcon active={active} />,
  },
  {
    key: 'agents',
    label: 'Agents',
    renderIcon: (active) => <FilledBotIcon active={active} />,
  },
  {
    key: 'agent-metrics',
    label: 'Agent Metric',
    renderIcon: (active) => <FilledChartIcon active={active} />,
  },
  {
    key: 'tools',
    label: 'Tools',
    renderIcon: (active) => <FilledToolsIcon active={active} />,
  },
  {
    key: 'organizations',
    label: 'Organizations',
    renderIcon: (active) => <FilledBuildingIcon active={active} />,
  },
  {
    key: 'active-members',
    label: 'Active Members',
    renderIcon: (active) => <FilledUserCheckIcon active={active} />,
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

    const sidebarAsideClass =
      'sticky top-0 flex h-screen w-[210px] shrink-0 flex-col gap-0 overflow-y-auto bg-white p-0 shadow-[inset_-1px_0_0_var(--border-subtle)] max-md:static max-md:h-auto max-md:w-full max-md:overflow-y-visible max-md:shadow-[inset_0_-1px_0_var(--border-subtle)]';
    const sidebarHeaderClass =
      'flex h-[60px] shrink-0 items-center justify-between border-b border-white/[0.08] bg-navy px-[18px] max-md:px-4';
    const sidebarNavClass =
      'flex flex-col gap-[6px] px-[10px] pt-[14px] max-md:flex-row max-md:gap-[6px] max-md:overflow-x-auto max-md:px-4 max-md:py-[10px]';

    return (
      <aside className={sidebarAsideClass} aria-label="Coach navigation">
        <div className={sidebarHeaderClass}>
          <img
            src={connectedCeoLogo}
            alt="Connected CEO"
            className="block h-[14px] w-auto max-w-full object-contain"
          />
        </div>

        <nav className={sidebarNavClass}>
          {isConversationPage ? (
            <div className="flex flex-col gap-2 max-md:shrink-0 max-md:flex-row max-md:items-center max-md:gap-2">
              <div className="flex items-center gap-[7px]">
                {projectSearchOpen ? (
                  <div className="flex h-[32px] w-full animate-[sidebarSearchExpand_0.16s_ease-out] items-center gap-[7px] rounded-[10px] border border-[#91c0fa] bg-white pr-[6px] pl-[10px] max-md:w-[185px]">
                    <Search
                      size={14}
                      strokeWidth={1.75}
                      className="shrink-0 text-[#64748b]"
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
                      className="min-w-0 flex-1 border-0 bg-transparent text-[12.5px] text-[#0f172a] outline-none placeholder:text-[#8492a6]"
                      aria-label="Search chats"
                    />
                    <button
                      type="button"
                      className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border-0 bg-transparent p-0 text-[#64748b] transition-[background-color,color] duration-150 hover:bg-[#f1f5f9] hover:text-[#0f172a]"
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
                      className="inline-flex h-[32px] min-w-0 flex-1 cursor-pointer items-center gap-[7px] rounded-[10px] border border-[#91c0fa] bg-white px-[10px] text-[12px] font-medium text-[#1a73e8] transition-[background-color,border-color] duration-150 hover:border-[#6ea8f7] hover:bg-[#f4f8ff]"
                      onClick={() => onAskAboutProject?.()}
                    >
                      <span
                        className="inline-flex shrink-0 items-center justify-center bg-transparent text-[#1a73e8]"
                        aria-hidden="true"
                      >
                        <Mic size={13} strokeWidth={2} />
                      </span>
                      <span className="truncate">Ask about project</span>
                    </button>

                    <button
                      type="button"
                      className="inline-flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[#dce5f2] bg-white p-0 text-[#475569] transition-[background-color,border-color,color] duration-150 hover:border-[#91c0fa] hover:bg-[#f4f8ff] hover:text-[#1a73e8]"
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
              className="group/nav flex w-full cursor-pointer items-center gap-[11px] rounded-[10px] border-0 bg-[#e8f1ff] px-3 h-[32px] py-0 text-left text-[13.5px] font-medium text-[#0b66e4] no-underline transition-[background-color,color] duration-150 max-md:w-auto max-md:whitespace-nowrap"
              onClick={() => onSelectCoachProject?.(null)}
              aria-current="page"
            >
              <FilledMessageIcon active />
              <span className="flex-1 truncate">Requests</span>
            </button>
          )}

          {isConversationPage && coachProjects.length > 0 && (
            <div className="mt-[14px] flex flex-col gap-1 max-md:mt-0 max-md:flex-row max-md:items-center max-md:gap-[6px]">
              <div className="flex items-center justify-between py-[2px] pr-[6px] pl-3 max-md:hidden">
                <span className="text-[12.5px] font-medium text-[#5b6b82]">
                  Chats
                </span>
                <button
                  type="button"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] border-0 bg-transparent p-0 text-[#64748b] transition-[color,background-color] duration-150 hover:bg-[#f4f7fc] hover:text-[#0f172a]"
                  onClick={() => onNewChat?.()}
                  aria-label="New chat"
                  title="New chat"
                >
                  <Plus size={15} strokeWidth={1.75} />
                </button>
              </div>

              <div className="flex flex-col gap-[2px] max-md:flex-row max-md:items-center max-md:gap-[6px]">
                {visibleCoachProjects.map((project) => {
                  const isActive = selectedCoachProjectId === project.id;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      className={`w-full cursor-pointer rounded-[10px] border-0 px-3 py-2 text-left text-[13px] transition-[background-color,color] duration-150 max-md:w-auto max-md:whitespace-nowrap ${
                        isActive
                          ? 'bg-[#e8f1ff] font-medium text-[#0b66e4]'
                          : 'bg-transparent font-normal text-[#1e293b] hover:bg-[#f4f7fc] hover:text-[#0f172a]'
                      }`}
                      onClick={() => onSelectCoachProject?.(project.id)}
                      title={project.title}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="block truncate">{project.title}</span>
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
    <aside
      className="sticky top-0 flex h-screen w-[210px] shrink-0 flex-col gap-0 overflow-y-auto bg-white p-0 shadow-[inset_-1px_0_0_var(--border-subtle)] max-md:static max-md:h-auto max-md:w-full max-md:overflow-y-visible max-md:shadow-[inset_0_-1px_0_var(--border-subtle)]"
      aria-label="Primary navigation"
    >
      <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-white/[0.08] bg-navy px-[18px] max-md:px-4">
        <img
          src={connectedCeoLogo}
          alt="Connected CEO"
          className="block h-[14px] w-auto max-w-full object-contain"
        />
      </div>

      <nav className="flex flex-col gap-[6px] px-[10px] pt-[14px] max-md:flex-row max-md:gap-[6px] max-md:overflow-x-auto max-md:px-4 max-md:py-[10px]">
        {ADMIN_MENU_ITEMS.map(({ key, label, renderIcon }) => {
          const isActive = activeMenu === key;
          return (
            <button
              key={key}
              type="button"
              className={`group/nav flex w-full cursor-pointer items-center gap-[11px] rounded-[10px] border-0 px-3 h-[32px] py-0 text-left text-[13.5px] font-medium no-underline transition-[background-color,color] duration-150 max-md:w-auto max-md:whitespace-nowrap ${
                isActive
                  ? 'bg-[#e8f1ff] text-[#0b66e4]'
                  : 'bg-transparent text-[#1e293b] hover:bg-[#f4f7fc] hover:text-[#0f172a]'
              }`}
              onClick={() => onSelect(key)}
              aria-current={isActive ? 'page' : undefined}
            >
              {renderIcon(isActive)}
              <span className="flex-1 truncate">{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mx-3 mt-auto mb-[14px] border-t border-border-subtle pt-[10px] max-md:mx-4 max-md:mt-0 max-md:mb-3 max-md:pt-[10px]">
        <a
          href="/coach-login"
          target="_blank"
          rel="noopener noreferrer"
          className="group/nav flex w-full cursor-pointer items-center gap-[11px] rounded-[10px] border-0 bg-transparent px-3 h-[32px] py-0 text-left text-[13.5px] font-medium text-[#1e293b] no-underline transition-[background-color,color] duration-150 hover:bg-[#f4f7fc] hover:text-[#0f172a] max-md:w-auto max-md:whitespace-nowrap"
        >
          <FilledLoginIcon />
          <span className="flex-1 truncate">Coach Login</span>
        </a>
      </div>
    </aside>
  );
}
