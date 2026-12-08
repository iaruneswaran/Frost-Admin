import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Agent } from '../types';
import { AgentAnalyticsView } from './AgentAnalyticsView';
import { AgentAvatar } from './AgentAvatar';
import { AgentBuilderWorkspace } from './AgentBuilderWorkspace';
import { SearchInput } from './SearchInput';

interface AgentsViewProps {
  agents: Agent[];
  onCreateAgent: (agent: Omit<Agent, 'id'>) => Agent;
  onUpdateAgent: (agent: Agent) => void;
}

export function AgentsView({
  agents,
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
      <div className="page-header">
        <div>
          <h1 className="page-title">Agents</h1>
        </div>

        <div className="page-header-actions">
          <div className="header-search">
            <SearchInput
              id="agents-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search agents by name, category, or description..."
            />
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreateStudio}
          >
            <Plus size={15} strokeWidth={2} />
            Create Agent
          </button>
        </div>
      </div>

      {visibleAgents.length === 0 ? (
        <div className="list-card">
          <div className="empty-state">
            {agents.length === 0
              ? 'No agents created yet.'
              : 'No matching agents found.'}
          </div>
        </div>
      ) : (
        <div className="agents-cards-grid">
          {visibleAgents.map((agent, index) => {
            const modelName = agent.modelConfig?.model ?? 'GPT-6';
            const reasoning = agent.modelConfig?.reasoning ?? 'medium';
            const knowledgeCount = agent.knowledgeSources?.length ?? 0;
            const enabledTools = (agent.tools ?? []).filter((t) => t.enabled);
            const visibility = agent.visibility ?? 'team';
            const memory = agent.memory;
            const memorySummary = memory?.sessionOnly
              ? 'Session Only'
              : memory?.rememberConversations === false
                ? 'Off'
                : `Enabled (${memory?.retentionDays === 'unlimited' ? 'Unlimited' : `${memory?.retentionDays ?? '30'}d`})`;

            return (
              <article
                key={agent.id}
                role="button"
                tabIndex={0}
                className="surface-card agent-card agent-card-clickable"
                onClick={() => setAnalyticsAgentId(agent.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setAnalyticsAgentId(agent.id);
                  }
                }}
              >
                <div className="agent-card-header">
                  <div className="agent-card-identity">
                    <AgentAvatar
                      name={agent.name}
                      index={index}
                      variant={agent.avatarVariant}
                      avatarUrl={agent.avatarUrl}
                      size={40}
                    />
                    <div className="agent-card-title-wrap">
                      <h2 className="agent-name">{agent.name}</h2>
                      <span className="agent-card-category">
                        {agent.category ?? 'General Copilot'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={(event) => {
                      event.stopPropagation();
                      openEditStudio(agent);
                    }}
                  >
                    Configure
                  </button>
                </div>

                <hr className="plan-divider" />

                <div className="agent-card-specs">
                  <div className="meta-item">
                    <span className="meta-label">Model</span>
                    <span className="meta-value">{modelName}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Reasoning</span>
                    <span className="meta-value agent-card-cap">
                      {reasoning}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Knowledge</span>
                    <span className="meta-value">
                      {knowledgeCount > 0
                        ? `${knowledgeCount} Source${knowledgeCount === 1 ? '' : 's'}`
                        : 'None'}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Memory</span>
                    <span className="meta-value">{memorySummary}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Visibility</span>
                    <span className="meta-value agent-card-cap">
                      {visibility}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Streaming</span>
                    <span className="meta-value">
                      {agent.modelConfig?.streaming === false ? 'Off' : 'On'}
                    </span>
                  </div>
                </div>

                <div className="agent-card-tools">
                  <span className="meta-label">Tools</span>
                  {enabledTools.length > 0 ? (
                    <div className="agent-card-tools-list">
                      {enabledTools.map((tool) => (
                        <span key={tool.id} className="agent-name-tag">
                          {tool.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="agent-card-empty-tools">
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
