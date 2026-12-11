import { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { OrganizationRequestView } from './components/OrganizationRequestView';
import { GrowthCoachesView } from './components/GrowthCoachesView';
import { PlansView } from './components/PlansView';
import { AgentMetricsView } from './components/AgentMetricsView';
import { AgentsView } from './components/AgentsView';
import { ToolsView } from './components/ToolsView';
import { OrganizationsView } from './components/OrganizationsView';
import { ActiveMembersView } from './components/ActiveMembersView';
import { CoachRequestsView } from './components/CoachRequestsView';
import { CoachResetPasswordView } from './components/CoachResetPasswordView';
import { LoginView } from './components/LoginView';
import {
  INITIAL_AGENTS,
  INITIAL_COACH_MESSAGES,
  INITIAL_GROWTH_COACHES,
  INITIAL_MCP_TOOLS,
  INITIAL_ORGANIZATION_REQUESTS,
  INITIAL_ORGANIZATIONS,
  INITIAL_PLANS,
} from './data/initialData';
import type {
  Agent,
  AuthSession,
  DashboardMode,
  GrowthCoach,
  McpToolConfig,
  MenuKey,
  OrganizationRequest,
  Plan,
  RequestStatus,
} from './types';

const SESSION_STORAGE_KEYS: Record<DashboardMode, string> = {
  admin: 'frost_atlas_admin_session',
  coach: 'frost_atlas_coach_session',
};

const COACHES_STORAGE_KEY = 'frost_atlas_growth_coaches';
const COACH_PASSWORDS_STORAGE_KEY = 'frost_atlas_coach_passwords';
const COACH_RESET_PATH = '/coach-reset-password';

const LOGIN_PATHS: Record<DashboardMode, string> = {
  admin: '/login',
  coach: '/coach-login',
};

const HOME_PATHS: Record<DashboardMode, string> = {
  admin: '/',
  coach: '/coach',
};

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function isCoachPathname(pathname: string): boolean {
  return (
    pathname === '/coach-login' ||
    pathname === COACH_RESET_PATH ||
    pathname === '/coach' ||
    pathname.startsWith('/coach/')
  );
}

function readStoredCoaches(): GrowthCoach[] {
  try {
    const raw = window.localStorage.getItem(COACHES_STORAGE_KEY);
    if (!raw) return INITIAL_GROWTH_COACHES;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as GrowthCoach[])
      : INITIAL_GROWTH_COACHES;
  } catch {
    return INITIAL_GROWTH_COACHES;
  }
}

function readStoredCoachPasswords(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(COACH_PASSWORDS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

function readStoredSession(mode: DashboardMode): AuthSession | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEYS[mode]);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      typeof parsed.name === 'string' &&
      parsed.name.trim() &&
      typeof parsed.email === 'string' &&
      parsed.email.trim()
    ) {
      return { name: parsed.name, email: parsed.email };
    }
    return null;
  } catch {
    return null;
  }
}

export function App() {
  const [pathname, setPathname] = useState<string>(
    () => window.location.pathname,
  );
  const [locationSearch, setLocationSearch] = useState<string>(
    () => window.location.search,
  );
  const [loginPrefillEmail, setLoginPrefillEmail] = useState('');
  const [loginNotice, setLoginNotice] = useState('');
  const [sessions, setSessions] = useState<
    Record<DashboardMode, AuthSession | null>
  >(() => ({
    admin: readStoredSession('admin'),
    coach: readStoredSession('coach'),
  }));
  const [activeMenu, setActiveMenu] = useState<MenuKey>('organization-request');
  const [orgResetSignal, setOrgResetSignal] = useState(0);
  const [activeMembersResetSignal, setActiveMembersResetSignal] = useState(0);
  const [coachResetSignal, setCoachResetSignal] = useState(0);
  const [agentsResetSignal, setAgentsResetSignal] = useState(0);
  const [metricsResetSignal, setMetricsResetSignal] = useState(0);
  const [toolsResetSignal, setToolsResetSignal] = useState(0);
  const [selectedCoachProjectId, setSelectedCoachProjectId] = useState<
    string | null
  >(null);
  const [isProjectDetailsOpen, setIsProjectDetailsOpen] = useState(false);
  const [focusComposerSignal, setFocusComposerSignal] = useState(0);
  const [chatSessionVersions, setChatSessionVersions] = useState<
    Record<string, number>
  >({});
  const [requests, setRequests] = useState<OrganizationRequest[]>(
    INITIAL_ORGANIZATION_REQUESTS,
  );
  const [coaches, setCoaches] = useState<GrowthCoach[]>(readStoredCoaches);
  const [coachPasswords, setCoachPasswords] = useState<Record<string, string>>(
    readStoredCoachPasswords,
  );
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [mcpTools, setMcpTools] = useState<McpToolConfig[]>(INITIAL_MCP_TOOLS);
  const [plans, setPlans] = useState<Plan[]>(INITIAL_PLANS);

  const isResetPasswordPage = pathname === COACH_RESET_PATH;
  const isCoachPortal = isCoachPathname(pathname);
  const dashboardMode: DashboardMode = isCoachPortal ? 'coach' : 'admin';
  const activeSession = sessions[dashboardMode];

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
      setLocationSearch(window.location.search);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (isResetPasswordPage) {
      document.title = 'Set Coach Password · Connected CEO';
      return;
    }

    const loginPath = LOGIN_PATHS[dashboardMode];
    const homePath = HOME_PATHS[dashboardMode];

    if (!activeSession) {
      document.title =
        dashboardMode === 'coach'
          ? 'Coach Login · Connected CEO'
          : 'Admin Login · Connected CEO';
      if (pathname !== loginPath) {
        window.history.replaceState(null, '', loginPath);
      }
      return;
    }

    document.title =
      dashboardMode === 'coach'
        ? 'Coach Dashboard · Connected CEO'
        : 'Admin Panel';
    if (pathname === loginPath) {
      window.history.replaceState(null, '', homePath);
    }
  }, [dashboardMode, activeSession, pathname, isResetPasswordPage]);

  const handleLogin = (session: AuthSession) => {
    try {
      window.sessionStorage.setItem(
        SESSION_STORAGE_KEYS[dashboardMode],
        JSON.stringify(session),
      );
    } catch {
      // Ignore storage errors and keep session in memory.
    }
    setLoginNotice('');
    setLoginPrefillEmail('');
    setSessions((prev) => ({ ...prev, [dashboardMode]: session }));
    const nextPath = HOME_PATHS[dashboardMode];
    window.history.pushState(null, '', nextPath);
    setPathname(nextPath);
    setLocationSearch('');
  };

  const handleSignOut = () => {
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEYS[dashboardMode]);
    } catch {
      // Ignore storage errors.
    }
    setSessions((prev) => ({ ...prev, [dashboardMode]: null }));
    setSelectedCoachProjectId(null);
    setIsProjectDetailsOpen(false);
    const nextPath = LOGIN_PATHS[dashboardMode];
    window.history.pushState(null, '', nextPath);
    setPathname(nextPath);
    setLocationSearch('');
  };

  const handleOpenCoachResetPassword = (email: string, token: string) => {
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEYS.coach);
    } catch {
      // Ignore storage errors.
    }
    setSessions((prev) => ({ ...prev, coach: null }));
    const params = new URLSearchParams({ token, email });
    const search = `?${params.toString()}`;
    window.history.pushState(null, '', `${COACH_RESET_PATH}${search}`);
    setPathname(COACH_RESET_PATH);
    setLocationSearch(search);
  };

  const handleCompleteCoachPasswordReset = (
    email: string,
    newPassword: string,
  ) => {
    const normalizedEmail = email.trim().toLowerCase();
    setCoachPasswords((prev) => {
      const next = { ...prev, [normalizedEmail]: newPassword };
      try {
        window.localStorage.setItem(
          COACH_PASSWORDS_STORAGE_KEY,
          JSON.stringify(next),
        );
      } catch {
        // Ignore storage errors.
      }
      return next;
    });

    setCoaches((prev) => {
      const next = prev.map((coach) =>
        coach.email?.toLowerCase() === normalizedEmail
          ? {
              ...coach,
              passwordSetupStatus: 'completed' as const,
              passwordResetToken: undefined,
            }
          : coach,
      );
      try {
        window.localStorage.setItem(COACHES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  };

  const handleGoToCoachLogin = (prefillEmail?: string, notice?: string) => {
    setLoginPrefillEmail(prefillEmail ?? '');
    setLoginNotice(notice ?? '');
    window.history.pushState(null, '', LOGIN_PATHS.coach);
    setPathname(LOGIN_PATHS.coach);
    setLocationSearch('');
  };

  const handleSelectMenu = (menu: MenuKey) => {
    setActiveMenu(menu);
    if (menu === 'organizations') {
      setOrgResetSignal((prev) => prev + 1);
    }
    if (menu === 'active-members') {
      setActiveMembersResetSignal((prev) => prev + 1);
    }
    if (menu === 'growth-coaches') {
      setCoachResetSignal((prev) => prev + 1);
    }
    if (menu === 'agents') {
      setAgentsResetSignal((prev) => prev + 1);
    }
    if (menu === 'tools') {
      setToolsResetSignal((prev) => prev + 1);
    }
    if (menu === 'agent-metrics') {
      setMetricsResetSignal((prev) => prev + 1);
    }
  };

  const handleUpdateRequestStatus = (id: string, status: RequestStatus) => {
    setRequests((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  };

  const handleCreateCoach = (
    coachData: Omit<GrowthCoach, 'id'>,
  ): GrowthCoach => {
    const newCoach: GrowthCoach = { id: createId('coach'), ...coachData };
    setCoaches((prev) => {
      const next = [newCoach, ...prev];
      try {
        window.localStorage.setItem(COACHES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
    return newCoach;
  };

  const handleUpdateCoach = (updatedCoach: GrowthCoach) => {
    setCoaches((prev) => {
      const next = prev.map((coach) =>
        coach.id === updatedCoach.id ? updatedCoach : coach,
      );
      try {
        window.localStorage.setItem(COACHES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  };

  const handleCreateAgent = (agentData: Omit<Agent, 'id'>): Agent => {
    const newAgent: Agent = { id: createId('agent'), ...agentData };
    setAgents((prev) => [newAgent, ...prev]);
    return newAgent;
  };

  const handleUpdateAgent = (updatedAgent: Agent) => {
    setAgents((prev) =>
      prev.map((agent) =>
        agent.id === updatedAgent.id ? updatedAgent : agent,
      ),
    );
  };

  const handleCreateMcpTool = (
    toolData: Omit<McpToolConfig, 'id'>,
  ): McpToolConfig => {
    const newTool: McpToolConfig = {
      id: createId(
        toolData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'mcp-tool',
      ),
      ...toolData,
    };
    setMcpTools((prev) => [newTool, ...prev]);
    return newTool;
  };

  const handleUpdateMcpTool = (updatedTool: McpToolConfig) => {
    setMcpTools((prev) =>
      prev.map((tool) => (tool.id === updatedTool.id ? updatedTool : tool)),
    );
  };

  const handleCreatePlan = (planData: Omit<Plan, 'id'>) => {
    setPlans((prev) => [...prev, { id: createId('plan'), ...planData }]);
  };

  const handleUpdatePlan = (updatedPlan: Plan) => {
    setPlans((prev) =>
      prev.map((plan) => (plan.id === updatedPlan.id ? updatedPlan : plan)),
    );
  };

  const handleSelectCoachProject = (projectId: string | null) => {
    setSelectedCoachProjectId(projectId);
    setIsProjectDetailsOpen(projectId !== null);
  };

  const handleNewCoachChat = () => {
    if (!selectedCoachProjectId) return;
    setChatSessionVersions((prev) => ({
      ...prev,
      [selectedCoachProjectId]: (prev[selectedCoachProjectId] ?? 0) + 1,
    }));
    setFocusComposerSignal((prev) => prev + 1);
  };

  if (isResetPasswordPage) {
    const params = new URLSearchParams(locationSearch);
    return (
      <CoachResetPasswordView
        token={params.get('token') ?? ''}
        email={params.get('email') ?? ''}
        coaches={coaches}
        onSetPassword={handleCompleteCoachPasswordReset}
        onGoToCoachLogin={handleGoToCoachLogin}
      />
    );
  }

  if (!activeSession) {
    return (
      <LoginView
        key={`${dashboardMode}-${loginPrefillEmail}`}
        mode={dashboardMode}
        onLogin={handleLogin}
        initialEmail={dashboardMode === 'coach' ? loginPrefillEmail : ''}
        notice={dashboardMode === 'coach' ? loginNotice : ''}
        coachDirectory={coaches}
        coachPasswords={coachPasswords}
        onOpenResetLink={handleOpenCoachResetPassword}
      />
    );
  }

  const coachSidebarProjects = INITIAL_COACH_MESSAGES.map((item) => ({
    id: item.id,
    title: item.projectTitle,
  }));

  if (dashboardMode === 'coach' && selectedCoachProjectId !== null) {
    return (
      <CoachRequestsView
        messages={INITIAL_COACH_MESSAGES}
        organizations={INITIAL_ORGANIZATIONS}
        coachName={activeSession.name}
        coachEmail={activeSession.email}
        onSignOut={handleSignOut}
        selectedMessageId={selectedCoachProjectId}
        onSelectMessageId={handleSelectCoachProject}
        isDetailsOpen={isProjectDetailsOpen}
        onDetailsOpenChange={setIsProjectDetailsOpen}
        focusComposerSignal={focusComposerSignal}
        onNewChat={handleNewCoachChat}
        chatSessionVersion={chatSessionVersions[selectedCoachProjectId] ?? 0}
      />
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-[var(--bg-canvas)] max-md:flex-col">
      <Sidebar
        mode={dashboardMode}
        activeMenu={activeMenu}
        onSelect={handleSelectMenu}
        coachProjects={coachSidebarProjects}
        selectedCoachProjectId={selectedCoachProjectId}
        onSelectCoachProject={handleSelectCoachProject}
        onAskAboutProject={() => setFocusComposerSignal((prev) => prev + 1)}
        onNewChat={handleNewCoachChat}
      />

      <div className="flex w-full min-w-0 flex-1 flex-col bg-white">
        <TopHeader
          mode={dashboardMode}
          session={activeSession}
          onSignOut={handleSignOut}
          showProjectDetailsButton={false}
          isProjectDetailsOpen={isProjectDetailsOpen}
          onToggleProjectDetails={() =>
            setIsProjectDetailsOpen((prev) => !prev)
          }
        />

        <main className="w-full min-w-0 flex-1 bg-gradient-to-b from-[#EDF2FB] to-[#F5F8FD] px-6 pt-5 pb-7 max-md:px-4 max-md:py-6">
          <div className="w-full">
            {dashboardMode === 'coach' ? (
              <CoachRequestsView
                messages={INITIAL_COACH_MESSAGES}
                organizations={INITIAL_ORGANIZATIONS}
                coachName={activeSession.name}
                coachEmail={activeSession.email}
                selectedMessageId={selectedCoachProjectId}
                onSelectMessageId={handleSelectCoachProject}
                isDetailsOpen={isProjectDetailsOpen}
                onDetailsOpenChange={setIsProjectDetailsOpen}
                focusComposerSignal={focusComposerSignal}
                chatSessionVersion={
                  selectedCoachProjectId
                    ? (chatSessionVersions[selectedCoachProjectId] ?? 0)
                    : 0
                }
              />
            ) : (
              <>
                {activeMenu === 'organization-request' && (
                  <OrganizationRequestView
                    requests={requests}
                    onUpdateStatus={handleUpdateRequestStatus}
                  />
                )}

                {activeMenu === 'growth-coaches' && (
                  <GrowthCoachesView
                    key={coachResetSignal}
                    coaches={coaches}
                    onCreateCoach={handleCreateCoach}
                    onUpdateCoach={handleUpdateCoach}
                    onSetCoachPassword={handleCompleteCoachPasswordReset}
                    onOpenResetPassword={handleOpenCoachResetPassword}
                  />
                )}

                {activeMenu === 'plans' && (
                  <PlansView
                    plans={plans}
                    agents={agents}
                    onCreatePlan={handleCreatePlan}
                    onUpdatePlan={handleUpdatePlan}
                  />
                )}

                {activeMenu === 'agents' && (
                  <AgentsView
                    key={agentsResetSignal}
                    agents={agents}
                    availableTools={mcpTools}
                    onCreateAgent={handleCreateAgent}
                    onUpdateAgent={handleUpdateAgent}
                  />
                )}

                {activeMenu === 'agent-metrics' && (
                  <AgentMetricsView key={metricsResetSignal} agents={agents} />
                )}

                {activeMenu === 'tools' && (
                  <ToolsView
                    key={toolsResetSignal}
                    tools={mcpTools}
                    onCreateTool={handleCreateMcpTool}
                    onUpdateTool={handleUpdateMcpTool}
                  />
                )}

                {activeMenu === 'organizations' && (
                  <OrganizationsView
                    key={orgResetSignal}
                    organizations={INITIAL_ORGANIZATIONS}
                  />
                )}

                {activeMenu === 'active-members' && (
                  <ActiveMembersView
                    key={activeMembersResetSignal}
                    organizations={INITIAL_ORGANIZATIONS}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
