import { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { MembersRequestView } from './components/MembersRequestView';
import { GrowthCoachesView } from './components/GrowthCoachesView';
import { PlansView } from './components/PlansView';
import { AgentsView } from './components/AgentsView';
import { OrganizationsView } from './components/OrganizationsView';
import { CoachRequestsView } from './components/CoachRequestsView';
import { LoginView } from './components/LoginView';
import {
  INITIAL_AGENTS,
  INITIAL_COACH_MESSAGES,
  INITIAL_GROWTH_COACHES,
  INITIAL_MEMBER_REQUESTS,
  INITIAL_ORGANIZATIONS,
  INITIAL_PLANS,
} from './data/initialData';
import type {
  Agent,
  AuthSession,
  DashboardMode,
  GrowthCoach,
  MemberRequest,
  MenuKey,
  Plan,
  RequestStatus,
} from './types';

const SESSION_STORAGE_KEYS: Record<DashboardMode, string> = {
  admin: 'frost_atlas_admin_session',
  coach: 'frost_atlas_coach_session',
};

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
    pathname === '/coach' ||
    pathname.startsWith('/coach/')
  );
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
  const [sessions, setSessions] = useState<
    Record<DashboardMode, AuthSession | null>
  >(() => ({
    admin: readStoredSession('admin'),
    coach: readStoredSession('coach'),
  }));
  const [activeMenu, setActiveMenu] = useState<MenuKey>('members-request');
  const [orgResetSignal, setOrgResetSignal] = useState(0);
  const [selectedCoachProjectId, setSelectedCoachProjectId] = useState<
    string | null
  >(null);
  const [isProjectDetailsOpen, setIsProjectDetailsOpen] = useState(false);
  const [coachCustomTitles, setCoachCustomTitles] = useState<
    Record<string, string>
  >({});
  const [focusComposerSignal, setFocusComposerSignal] = useState(0);
  const [chatSessionVersions, setChatSessionVersions] = useState<
    Record<string, number>
  >({});
  const [requests, setRequests] = useState<MemberRequest[]>(
    INITIAL_MEMBER_REQUESTS,
  );
  const [coaches, setCoaches] = useState<GrowthCoach[]>(INITIAL_GROWTH_COACHES);
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [plans, setPlans] = useState<Plan[]>(INITIAL_PLANS);

  const isCoachPortal = isCoachPathname(pathname);
  const dashboardMode: DashboardMode = isCoachPortal ? 'coach' : 'admin';
  const activeSession = sessions[dashboardMode];

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const loginPath = LOGIN_PATHS[dashboardMode];
    const homePath = HOME_PATHS[dashboardMode];

    if (!activeSession) {
      document.title =
        dashboardMode === 'coach'
          ? 'Coach Login · Frost Atlas'
          : 'Admin Login · Frost Atlas';
      if (pathname !== loginPath) {
        window.history.replaceState(null, '', loginPath);
      }
      return;
    }

    document.title =
      dashboardMode === 'coach'
        ? 'Coach Dashboard · Frost Atlas'
        : 'Admin Panel';
    if (pathname === loginPath) {
      window.history.replaceState(null, '', homePath);
    }
  }, [dashboardMode, activeSession, pathname]);

  const handleLogin = (session: AuthSession) => {
    try {
      window.sessionStorage.setItem(
        SESSION_STORAGE_KEYS[dashboardMode],
        JSON.stringify(session),
      );
    } catch {
      // Ignore storage errors and keep session in memory.
    }
    setSessions((prev) => ({ ...prev, [dashboardMode]: session }));
    const nextPath = HOME_PATHS[dashboardMode];
    window.history.pushState(null, '', nextPath);
    setPathname(nextPath);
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
  };

  const handleSelectMenu = (menu: MenuKey) => {
    setActiveMenu(menu);
    if (menu === 'organizations') {
      setOrgResetSignal((prev) => prev + 1);
    }
  };

  const handleUpdateRequestStatus = (id: string, status: RequestStatus) => {
    setRequests((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  };

  const handleCreateCoach = (coachData: Omit<GrowthCoach, 'id'>) => {
    setCoaches((prev) => [{ id: createId('coach'), ...coachData }, ...prev]);
  };

  const handleCreateAgent = (agentData: Omit<Agent, 'id'>) => {
    setAgents((prev) => [...prev, { id: createId('agent'), ...agentData }]);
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
    setIsProjectDetailsOpen(false);
  };

  const handleRenameCoachProject = (projectId: string, title: string) => {
    setCoachCustomTitles((prev) => ({ ...prev, [projectId]: title }));
  };

  const handleNewCoachChat = () => {
    if (!selectedCoachProjectId) return;
    setChatSessionVersions((prev) => ({
      ...prev,
      [selectedCoachProjectId]: (prev[selectedCoachProjectId] ?? 0) + 1,
    }));
    setFocusComposerSignal((prev) => prev + 1);
  };

  if (!activeSession) {
    return <LoginView mode={dashboardMode} onLogin={handleLogin} />;
  }

  const coachSidebarProjects = INITIAL_COACH_MESSAGES.map((item) => ({
    id: item.id,
    title: coachCustomTitles[item.id] ?? item.projectTitle,
  }));

  return (
    <div className="app-shell">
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

      <div className="main-column">
        <TopHeader
          mode={dashboardMode}
          session={activeSession}
          onSignOut={handleSignOut}
          showProjectDetailsButton={
            dashboardMode === 'coach' && selectedCoachProjectId !== null
          }
          isProjectDetailsOpen={isProjectDetailsOpen}
          onToggleProjectDetails={() =>
            setIsProjectDetailsOpen((prev) => !prev)
          }
        />

        <main className="main-area">
          <div className="main-container">
            {dashboardMode === 'coach' ? (
              <CoachRequestsView
                messages={INITIAL_COACH_MESSAGES}
                organizations={INITIAL_ORGANIZATIONS}
                coachName={activeSession.name}
                selectedMessageId={selectedCoachProjectId}
                onSelectMessageId={handleSelectCoachProject}
                customTitles={coachCustomTitles}
                onRenameProject={handleRenameCoachProject}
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
                {activeMenu === 'members-request' && (
                  <MembersRequestView
                    requests={requests}
                    onUpdateStatus={handleUpdateRequestStatus}
                  />
                )}

                {activeMenu === 'growth-coaches' && (
                  <GrowthCoachesView
                    coaches={coaches}
                    onCreateCoach={handleCreateCoach}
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
                    agents={agents}
                    onCreateAgent={handleCreateAgent}
                  />
                )}

                {activeMenu === 'organizations' && (
                  <OrganizationsView
                    key={orgResetSignal}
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
