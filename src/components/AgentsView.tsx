import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Agent, AgentKnowledgeType, McpToolConfig } from '../types';
import { getSubtoolsForMcpTool, mergeAgentTools } from '../utils/mcpTools';
import { AgentAnalyticsView } from './AgentAnalyticsView';
import { AgentAvatar } from './AgentAvatar';
import { AgentBuilderWorkspace } from './AgentBuilderWorkspace';
import { SearchInput } from './SearchInput';

const KNOWLEDGE_TYPE_LABELS: Record<AgentKnowledgeType, string> = {
  files: 'Files',
  website: 'Website',
  database: 'Database',
  'google-drive': 'Google Drive',
  notion: 'Notion',
  sharepoint: 'SharePoint',
  api: 'API',
};

/** "Today, 4:20 PM", "Yesterday, 11:05 AM" or "Dec 4, 2026". */
function formatSavedAt(iso?: string): string {
  if (!iso) return 'Not updated yet';
  const saved = new Date(iso);
  if (Number.isNaN(saved.getTime())) return 'Not updated yet';
  const now = new Date();
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayDiff = Math.round((startOfDay(now) - startOfDay(saved)) / 86_400_000);
  const time = saved.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  if (dayDiff === 0) return `Today, ${time}`;
  if (dayDiff === 1) return `Yesterday, ${time}`;
  return saved.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

interface AgentsViewProps {
  agents: Agent[];
  availableTools?: McpToolConfig[];
  onCreateAgent: (agent: Omit<Agent, 'id'>) => Agent;
  onUpdateAgent: (agent: Agent) => void;
}

export function AgentsView({
  agents,
  availableTools,
  onCreateAgent,
  onUpdateAgent,
}: AgentsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [editingAgentId, setEditingAgentId] = useState<string | null>(null);
  const [analyticsAgentId, setAnalyticsAgentId] = useState<string | null>(null);

  const editingAgent =
    editingAgentId !== null
      ? (agents.find((agent) => agent.id === editingAgentId) ?? null)
      : null;

  const analyticsAgentIndex =
    analyticsAgentId !== null
      ? agents.findIndex((agent) => agent.id === analyticsAgentId)
      : -1;
  const analyticsAgent =
    analyticsAgentIndex >= 0 ? agents[analyticsAgentIndex] : null;

  const openCreateStudio = () => {
    setAnalyticsAgentId(null);
    setEditingAgentId(null);
    setIsBuilderOpen(true);
  };

  const openEditStudio = (agent: Agent) => {
    setEditingAgentId(agent.id);
    setIsBuilderOpen(true);
  };

  const handleSaveFromStudio = (
    agentData: Omit<Agent, 'id'>,
    existingId?: string,
  ): Agent => {
    if (existingId) {
      const updated: Agent = { id: existingId, ...agentData };
      onUpdateAgent(updated);
      setEditingAgentId(updated.id);
      return updated;
    }
    const created = onCreateAgent(agentData);
    setEditingAgentId(created.id);
    return created;
  };

  if (isBuilderOpen) {
    return (
      <AgentBuilderWorkspace
        key={editingAgent?.id ?? 'new-agent'}
        initialAgent={editingAgent}
        availableTools={availableTools}
        onBack={() => {
          setIsBuilderOpen(false);
          setEditingAgentId(null);
        }}
        onSaveAgent={handleSaveFromStudio}
      />
    );
  }

  if (analyticsAgent) {
    return (
      <AgentAnalyticsView
        agent={analyticsAgent}
        agentIndex={analyticsAgentIndex}
        onBack={() => setAnalyticsAgentId(null)}
        onConfigure={() => openEditStudio(analyticsAgent)}
      />
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleAgents = normalizedQuery
    ? agents.filter((agent) =>
        [agent.name, agent.description, agent.category ?? ''].some((field) =>
          field.toLowerCase().includes(normalizedQuery),
        ),
      )
    : agents;

  return (
    <section>
      <div className="mb-4 flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div>
          <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
            Agents
          </h1>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-md:ml-0 max-md:w-full max-md:justify-start">
          <div className="w-[220px] shrink-0 max-md:w-full">
            <SearchInput
              id="agents-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search agents by name, category, or description..."
              variant="header"
            />
          </div>

          <button
            type="button"
            className="inline-flex h-[32px] min-h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-navy bg-navy px-3 py-0 text-[13px] font-medium leading-none text-[var(--navy-foreground)]"
            onClick={openCreateStudio}
          >
            <Plus size={15} strokeWidth={2} />
            Create Agent
          </button>
        </div>
      </div>

      {visibleAgents.length === 0 ? (
        <div className="overflow-hidden rounded-[var(--radius-lg)] border-0 bg-surface shadow-[var(--shadow-card)]">
          <div className="px-6 py-12 text-center text-[13.5px] text-text-muted">
            {agents.length === 0
              ? 'No agents created yet.'
              : 'No matching agents found.'}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 items-stretch gap-4 max-[1024px]:grid-cols-2 max-md:grid-cols-1">
          {visibleAgents.map((agent, index) => {
            const knowledgeTypes = Array.from(
              new Set((agent.knowledgeSources ?? []).map((source) => source.type)),
            ).map((type) => KNOWLEDGE_TYPE_LABELS[type]);
            const enabledTools = mergeAgentTools(agent.tools, availableTools).filter(
              (t) => t.enabled,
            );
            const subtoolCount = enabledTools.reduce(
              (total, tool) =>
                total +
                (tool.selectedSubtools ?? getSubtoolsForMcpTool(tool)).length,
              0,
            );
            const isPublished = agent.status === 'published';

            return (
              <article
                key={agent.id}
                role="button"
                tabIndex={0}
                className="flex cursor-pointer flex-col gap-[14px] rounded-[var(--radius-lg)] border-0 bg-surface p-5 shadow-[var(--shadow-card)] transition-[box-shadow] duration-140"
                onClick={() => setAnalyticsAgentId(agent.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setAnalyticsAgentId(agent.id);
                  }
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <AgentAvatar
                      name={agent.name}
                      index={index}
                      variant={agent.avatarVariant}
                      avatarUrl={agent.avatarUrl}
                      size={40}
                    />
                    <div className="flex min-w-0 flex-col gap-[2px]">
                      <h2 className="m-0 truncate text-[14px] font-semibold leading-[1.45] text-text-primary">
                        {agent.name}
                      </h2>
                      <div className="flex min-w-0 flex-col gap-[3px]">
                        <span className="inline-flex items-center gap-[5px] text-[11px] font-medium text-text-secondary">
                          <span
                            className={`h-[6px] w-[6px] rounded-full ${
                              isPublished ? 'bg-[#16a34a]' : 'bg-[#d97706]'
                            }`}
                            aria-hidden="true"
                          />
                          {isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-border-default bg-surface px-3 py-0 text-[12px] font-medium leading-none text-text-primary"
                    onClick={(event) => {
                      event.stopPropagation();
                      openEditStudio(agent);
                    }}
                  >
                    Configure
                  </button>
                </div>

                {agent.description.trim() && (
                  <p className="m-0 line-clamp-2 text-[12.5px] leading-[1.5] text-text-secondary">
                    {agent.description}
                  </p>
                )}

                <hr className="m-0 h-px border-0 bg-[rgba(15,23,42,0.07)]" />

                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="text-[11px] text-text-muted">Knowledge</span>
                    <span
                      className="truncate text-[12.5px] font-medium text-text-primary"
                      title={knowledgeTypes.join(', ') || undefined}
                    >
                      {knowledgeTypes.length > 0 ? knowledgeTypes.join(', ') : 'None'}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="text-[11px] text-text-muted">Tools</span>
                    <span
                      className="text-[12.5px] font-medium text-text-primary"
                    >
                      {enabledTools.length > 0
                        ? `${enabledTools.length} tool${enabledTools.length === 1 ? '' : 's'} · ${subtoolCount} subtool${subtoolCount === 1 ? '' : 's'}`
                        : 'None'}
                    </span>
                  </div>
                  <div className="col-span-2 flex min-w-0 flex-col gap-[2px]">
                    <span className="text-[11px] text-text-muted">Last update</span>
                    <span
                      className="truncate text-[12.5px] font-medium text-text-primary"
                    >
                      {formatSavedAt(agent.updatedAt)}
                    </span>
                  </div>
                </div>

                <div className="mt-auto flex flex-col gap-[7px] border-t border-border-subtle pt-3">
                  <span className="text-[11px] text-text-muted">Tools</span>
                  {enabledTools.length > 0 ? (
                    <div className="flex flex-wrap gap-[6px]">
                      {enabledTools.map((tool) => (
                        <span
                          key={tool.id}
                          className="inline-flex items-center rounded-full border-0 bg-[rgba(11,102,228,0.08)] px-[11px] py-[5px] text-[12px] font-medium text-[#0b66e4]"
                        >
                          {tool.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[12px] text-text-muted">
                      No tools enabled
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
