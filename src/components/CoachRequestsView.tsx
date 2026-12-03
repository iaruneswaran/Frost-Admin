import { useState } from 'react';
import { ArrowUpRight, MessageSquare } from 'lucide-react';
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
            Incoming messages from workspace members in Frost Atlas V2. Click a
            message to open Atlas V2.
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
            <a
              key={item.id}
              href={item.redirectUrl}
              className="surface-card coach-message-card"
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

                  <span className="message-open-link">
                    <span>Open Chat</span>
                    <ArrowUpRight size={14} strokeWidth={2} />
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
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
