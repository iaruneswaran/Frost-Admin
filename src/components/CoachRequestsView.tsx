import { useState } from 'react';
import {
  ArrowUpRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
} from 'lucide-react';
import type { CoachRequestMessage } from '../types';
import { SearchInput } from './SearchInput';

interface CoachRequestsViewProps {
  messages: CoachRequestMessage[];
}

function getInitials(name: string): string {
  const cleaned = name.replace(/^(Dr|Mr|Ms|Mrs)\.\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function CoachRequestsView({ messages }: CoachRequestsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(
    null,
  );

  const selectedMessage = selectedMessageId
    ? (messages.find((item) => item.id === selectedMessageId) ?? null)
    : null;

  if (selectedMessage) {
    return (
      <section>
        <div className="page-header">
          <div>
            <div className="page-title-row">
              <button
                type="button"
                className="back-chevron-btn"
                onClick={() => setSelectedMessageId(null)}
                aria-label="Back to Requests"
                title="Back to Requests"
              >
                <ChevronLeft size={21} strokeWidth={1.75} />
              </button>
              <h1 className="page-title">{selectedMessage.projectTitle}</h1>
            </div>
            <p className="page-subtitle project-detail-subtitle">
              {selectedMessage.organization} · {selectedMessage.hub}
            </p>
          </div>

          <div className="page-header-actions">
            <a
              href={selectedMessage.redirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <span>Open Chat</span>
              <ArrowUpRight size={14} strokeWidth={2} />
            </a>
          </div>
        </div>

        <div className="org-detail-stack">
          <div className="detail-section">
            <h2 className="detail-section-title">Project Details</h2>
            <div className="surface-card detail-card-pad project-detail-card">
              <div className="project-details-grid">
                <div className="meta-item">
                  <span className="meta-label">User</span>
                  <span className="meta-value">
                    {selectedMessage.senderName}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Email</span>
                  <span className="meta-value">
                    {selectedMessage.senderEmail}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Organization</span>
                  <span className="meta-value">
                    {selectedMessage.organization}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Workspace</span>
                  <span className="meta-value">{selectedMessage.hub}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Requested</span>
                  <span className="meta-value">{selectedMessage.sentAt}</span>
                </div>
              </div>

              <div className="project-detail-divider" />

              <div className="project-secondary-grid">
                <div className="meta-item">
                  <span className="meta-label">Context Pack</span>
                  <span className="meta-value project-wrap-value">
                    {selectedMessage.contextPack}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Agents Involved</span>
                  <span className="meta-value project-wrap-value">
                    {selectedMessage.agentsInvolved.join(', ')}
                  </span>
                </div>
              </div>

              <div className="project-detail-divider" />

              <div className="project-notes-grid">
                <div className="meta-item">
                  <span className="meta-label">Project Scope</span>
                  <p className="project-body-text">
                    {selectedMessage.projectSummary}
                  </p>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Coach Request Note</span>
                  <p className="project-body-text">
                    {selectedMessage.message}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h2 className="detail-section-title">
              User &amp; Agents Conversation
            </h2>
            <div className="list-card">
              {selectedMessage.conversation.map((turn) => (
                <div key={turn.id} className="conversation-turn">
                  <div className="conversation-turn-header">
                    <div className="coach-sender-group">
                      {turn.senderType === 'user' ? (
                        <span className="atlas-member-avatar">
                          {getInitials(turn.senderName)}
                        </span>
                      ) : (
                        <span
                          className="agent-turn-avatar"
                          aria-hidden="true"
                        >
                          <Bot size={15} strokeWidth={1.75} />
                        </span>
                      )}
                      <div className="conversation-sender-line">
                        <span className="request-name">{turn.senderName}</span>
                        <span className="conversation-role">
                          {turn.senderType === 'user' ? 'User' : 'Agent'} ·{' '}
                          {turn.roleLabel}
                        </span>
                      </div>
                    </div>
                    <span className="message-time">{turn.timestamp}</span>
                  </div>
                  <p className="conversation-turn-text">{turn.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleMessages = normalizedQuery
    ? messages.filter((item) =>
        [
          item.senderName,
          item.organization,
          item.hub,
          item.projectTitle,
          item.message,
        ].some((field) => field.toLowerCase().includes(normalizedQuery)),
      )
    : messages;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Requests</h1>
          <p className="page-subtitle">
            Incoming messages from workspace members in Frost Atlas V2. Select a
            request to view project details.
          </p>
        </div>

        <div className="page-header-actions">
          <div className="header-search">
            <SearchInput
              id="coach-requests-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by sender, project, organization..."
            />
          </div>
        </div>
      </div>

      {visibleMessages.length === 0 ? (
        <div className="surface-card empty-state">
          No matching messages found.
        </div>
      ) : (
        <div className="coach-messages-stack">
          {visibleMessages.map((item) => (
            <button
              key={item.id}
              type="button"
              className="surface-card coach-message-card coach-message-btn"
              onClick={() => setSelectedMessageId(item.id)}
            >
              <div className="coach-message-body">
                <div className="coach-message-header">
                  <div className="coach-sender-group">
                    <span className="atlas-member-avatar">
                      {getInitials(item.senderName)}
                    </span>
                    <div className="coach-sender-meta">
                      <span className="request-name">{item.senderName}</span>
                      <span className="message-time">{item.sentAt}</span>
                    </div>
                  </div>

                  <span className="row-chevron-action">
                    <span>View details</span>
                    <ChevronRight size={15} strokeWidth={1.75} />
                  </span>
                </div>

                <p className="coach-message-text">{item.message}</p>
              </div>

              <div className="coach-message-footer">
                <div className="coach-footer-item">
                  <span className="meta-label">Project</span>
                  <span className="coach-project-value">
                    <MessageSquare size={13} strokeWidth={1.75} />
                    <span>{item.projectTitle}</span>
                  </span>
                </div>

                <div className="coach-footer-item">
                  <span className="meta-label">Organization</span>
                  <span className="meta-value">{item.organization}</span>
                </div>

                <div className="coach-footer-item">
                  <span className="meta-label">Workspace</span>
                  <span className="meta-value">{item.hub}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
