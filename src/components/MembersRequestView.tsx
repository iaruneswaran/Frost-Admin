import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { MemberRequest, RequestStatus } from '../types';
import { SearchInput } from './SearchInput';

interface PendingAction {
  request: MemberRequest;
  action: 'approved' | 'rejected';
}

interface MembersRequestViewProps {
  requests: MemberRequest[];
  onUpdateStatus: (id: string, status: RequestStatus) => void;
}

const FILTER_TABS: Array<{ key: RequestStatus; label: string }> = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
];

export function MembersRequestView({
  requests,
  onUpdateStatus,
}: MembersRequestViewProps) {
  const [filter, setFilter] = useState<RequestStatus>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null,
  );

  useEffect(() => {
    if (!pendingAction) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPendingAction(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingAction]);

  const handleConfirmAction = () => {
    if (!pendingAction) return;
    onUpdateStatus(pendingAction.request.id, pendingAction.action);
    setPendingAction(null);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleRequests = requests.filter((request) => {
    if (request.status !== filter) return false;
    if (!normalizedQuery) return true;

    return [
      request.userName,
      request.role,
      request.organization,
      request.email,
      request.country,
    ].some((field) => field.toLowerCase().includes(normalizedQuery));
  });

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Members Request</h1>
          <p className="page-subtitle">
            Review incoming membership requests and approve or reject access.
          </p>
        </div>

        <div className="page-header-actions">
          <div className="header-search">
            <SearchInput
              id="members-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by name, organization, email..."
            />
          </div>

          <div
            className="segmented-tabs"
            role="tablist"
            aria-label="Filter requests"
          >
            {FILTER_TABS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                className={`segmented-tab ${filter === key ? 'active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="list-card">
        {visibleRequests.length === 0 ? (
          <div className="empty-state">No requests in this view.</div>
        ) : (
          visibleRequests.map((request) => (
            <div key={request.id} className="list-row">
              <div className="request-info">
                <div className="request-top">
                  <span className="request-name">{request.userName}</span>
                </div>

                <div className="member-request-meta-grid">
                  <div className="meta-item">
                    <span className="meta-label">Organization</span>
                    <span className="meta-value">{request.organization}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Designation</span>
                    <span className="meta-value">{request.role}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Number of employees</span>
                    <span className="meta-value">
                      {request.employeesCount} employees
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Email</span>
                    <span className="meta-value">{request.email}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Country</span>
                    <span className="meta-value">{request.country}</span>
                  </div>
                </div>
              </div>

              <div className="request-actions">
                {request.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        setPendingAction({ request, action: 'approved' })
                      }
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        setPendingAction({ request, action: 'rejected' })
                      }
                    >
                      Reject
                    </button>
                  </>
                )}

                {request.status === 'approved' && (
                  <button
                    type="button"
                    className="btn btn-disabled btn-sm"
                    disabled
                  >
                    Approved
                  </button>
                )}

                {request.status === 'rejected' && (
                  <button
                    type="button"
                    className="btn btn-disabled btn-sm"
                    disabled
                  >
                    Rejected
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {pendingAction && (
        <div
          className="confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-action-title"
          onClick={() => setPendingAction(null)}
        >
          <div
            className="confirm-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="confirm-header">
              <h2 id="confirm-action-title" className="confirm-title">
                {pendingAction.action === 'approved'
                  ? 'Approve membership request'
                  : 'Reject membership request'}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setPendingAction(null)}
                aria-label="Close confirmation dialog"
              >
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>

            <div className="confirm-body">
              <p className="confirm-message">
                {pendingAction.action === 'approved'
                  ? `Are you sure you want to approve ${pendingAction.request.userName}'s membership request?`
                  : `Are you sure you want to reject ${pendingAction.request.userName}'s membership request?`}
              </p>

              <div className="confirm-summary">
                <div className="meta-item">
                  <span className="meta-label">Organization</span>
                  <span className="meta-value">
                    {pendingAction.request.organization}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Email</span>
                  <span className="meta-value">
                    {pendingAction.request.email}
                  </span>
                </div>
              </div>
            </div>

            <div className="confirm-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setPendingAction(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={
                  pendingAction.action === 'approved'
                    ? 'btn btn-primary'
                    : 'btn btn-danger'
                }
                onClick={handleConfirmAction}
              >
                {pendingAction.action === 'approved'
                  ? 'Confirm Approve'
                  : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
