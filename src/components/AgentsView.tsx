import { useState } from 'react';
import { FileText, Plus } from 'lucide-react';
import type { Agent } from '../types';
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

  const editingAgent =
    editingAgentId !== null
      ? (agents.find((agent) => agent.id === editingAgentId) ?? null)
      : null;

  const openCreateStudio = () => {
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

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleAgents = normalizedQuery
    ? agents.filter((agent) =>
        [
          agent.name,
          agent.description,
          agent.category ?? '',
          agent.mdFileName ?? '',
        ].some((field) => field.toLowerCase().includes(normalizedQuery)),
      )
    : agents;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Agents</h1>
          <p className="page-subtitle">
            Manage available agents, instructions, knowledge, and tools.
          </p>
        </div>

        <div className="page-header-actions">
          <div className="header-search">
            <SearchInput
              id="agents-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search agents by name, category, or file..."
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

      <div className="list-card">
        {visibleAgents.length === 0 ? (
          <div className="empty-state">
            {agents.length === 0
              ? 'No agents created yet.'
              : 'No matching agents found.'}
          </div>
        ) : (
          visibleAgents.map((agent, index) => {
            const agentStatus = agent.status ?? 'published';
            return (
              <div key={agent.id} className="agent-row">
                <div className="agent-row-main">
                  <AgentAvatar
                    name={agent.name}
                    index={index}
                    variant={agent.avatarVariant}
                    avatarUrl={agent.avatarUrl}
                  />
                  <div className="agent-info">
                    <div className="agent-name-line">
                      <h2 className="agent-name">{agent.name}</h2>
                      <span
                        className={`agent-status-pill ${agentStatus === 'published' ? 'published' : 'draft'}`}
                      >
                        {agentStatus === 'published' ? 'Published' : 'Draft'}
                      </span>
                      {agent.category && (
                        <span className="agent-category-chip">
                          {agent.category}
                        </span>
                      )}
                    </div>
                    <p className="agent-description">{agent.description}</p>
                  </div>
                </div>

                <div className="agent-row-right">
                  {agent.mdFileName && (
                    <div className="agent-file-chip" title={agent.mdFileName}>
                      <FileText size={13} strokeWidth={1.75} />
                      <span>{agent.mdFileName}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openEditStudio(agent)}
                  >
                    Configure
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
