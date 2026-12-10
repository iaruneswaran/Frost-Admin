import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { OrganizationRequest, RequestStatus } from '../types';
import { SearchInput } from './SearchInput';

interface PendingAction {
  request: OrganizationRequest;
  action: 'approved' | 'rejected';
}

interface OrganizationRequestViewProps {
  requests: OrganizationRequest[];
  onUpdateStatus: (id: string, status: RequestStatus) => void;
}

const FILTER_TABS: Array<{ key: RequestStatus; label: string }> = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
];

export function OrganizationRequestView({
  requests,
  onUpdateStatus,
}: OrganizationRequestViewProps) {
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
      request.organization,
      request.role,
      request.email,
      request.country,
      request.requestedAt,
    ].some((field) => field.toLowerCase().includes(normalizedQuery));
  });

  return (
    <section>
      <div className="mb-4 flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div>
          <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
            Organization Request
          </h1>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-md:ml-0 max-md:w-full max-md:justify-start">
          <div className="w-[220px] shrink-0 max-md:w-full">
            <SearchInput
              id="organization-requests-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by organization, email, country..."
              variant="header"
            />
          </div>

          <div
            className="inline-flex h-[32px] items-center gap-[2px] rounded-full border border-border-subtle bg-subtle p-[2px]"
            role="tablist"
            aria-label="Filter requests"
          >
            {FILTER_TABS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                className={`inline-flex h-full cursor-pointer items-center gap-[5px] whitespace-nowrap rounded-full border-0 px-3 text-[12.5px] font-medium hover:text-text-primary ${
                  filter === key
                    ? 'bg-surface text-text-primary'
                    : 'bg-transparent text-text-muted'
                }`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-[var(--radius-lg)] border-0 bg-surface shadow-[var(--shadow-card)]">
        {visibleRequests.length === 0 ? (
          <div className="px-6 py-12 text-center text-[13.5px] text-text-muted">
            No requests in this view.
          </div>
        ) : (
          visibleRequests.map((request) => (
            <div
              key={request.id}
              className="flex items-center justify-between gap-[18px] border-b border-border-subtle px-[18px] py-[14px] last:border-b-0 max-md:flex-col max-md:items-stretch"
            >
              <div className="min-w-0 flex-1">
                <div className="grid max-w-[1140px] grid-cols-[minmax(0,1.3fr)_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.45fr)_minmax(0,0.75fr)_minmax(0,0.85fr)] gap-x-5 gap-y-3 max-[960px]:grid-cols-2 max-[960px]:gap-x-8 max-[960px]:gap-y-3">
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Organization Name
                    </span>
                    <span className="truncate text-[14px] font-semibold leading-[1.45] text-text-primary">
                      {request.organization}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Designation
                    </span>
                    <span className="truncate text-[12.5px] font-medium text-text-primary">
                      {request.role}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Number of employees
                    </span>
                    <span className="truncate text-[12.5px] font-medium text-text-primary">
                      {request.employeesCount} employees
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Email
                    </span>
                    <span className="truncate text-[12.5px] font-medium text-text-primary">
                      {request.email}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Country
                    </span>
                    <span className="truncate text-[12.5px] font-medium text-text-primary">
                      {request.country}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Request Date
                    </span>
                    <span className="truncate text-[12.5px] font-medium text-text-primary">
                      {request.requestedAt}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-row items-center justify-end gap-2 max-md:justify-start">
                {request.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      className="inline-flex min-h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-navy bg-navy px-3 py-[6px] text-[12px] font-medium leading-none text-[var(--navy-foreground)]"
                      onClick={() =>
                        setPendingAction({ request, action: 'approved' })
                      }
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="inline-flex min-h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-border-default bg-surface px-3 py-[6px] text-[12px] font-medium leading-none text-text-primary"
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
                    className="inline-flex min-h-[32px] cursor-not-allowed items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-border-default bg-subtle px-3 py-[6px] text-[12px] font-medium leading-none text-[#8c8c94]"
                    disabled
                  >
                    Approved
                  </button>
                )}

                {request.status === 'rejected' && (
                  <button
                    type="button"
                    className="inline-flex min-h-[32px] cursor-not-allowed items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-border-default bg-subtle px-3 py-[6px] text-[12px] font-medium leading-none text-[#8c8c94]"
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
          className="fixed inset-0 z-60 flex items-center justify-center bg-[oklch(20%_0.04_255_/_0.28)] p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-action-title"
          onClick={() => setPendingAction(null)}
        >
          <div
            className="w-full max-w-[440px] animate-[confirmPop_0.16s_ease-out] overflow-hidden rounded-[var(--radius-lg)] border border-border-default bg-surface shadow-[var(--shadow-popover)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-[22px] py-[18px]">
              <h2
                id="confirm-action-title"
                className="m-0 text-[15.5px] font-semibold tracking-[-0.015em] text-text-primary"
              >
                {pendingAction.action === 'approved'
                  ? 'Approve organization request'
                  : 'Reject organization request'}
              </h2>
              <button
                type="button"
                className="inline-flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-border-default bg-surface text-text-muted transition-[background-color,color] duration-150 hover:bg-subtle hover:text-text-primary"
                onClick={() => setPendingAction(null)}
                aria-label="Close confirmation dialog"
              >
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex flex-col gap-[14px] px-[22px] py-[18px]">
              <p className="m-0 text-[13.5px] leading-[1.55] text-text-secondary">
                {pendingAction.action === 'approved'
                  ? `Are you sure you want to approve ${pendingAction.request.organization}'s organization request?`
                  : `Are you sure you want to reject ${pendingAction.request.organization}'s organization request?`}
              </p>

              <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-[var(--radius-md)] border-0 bg-[var(--bg-sidebar)] px-[14px] py-3">
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">
                    Organization Name
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {pendingAction.request.organization}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">Email</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {pendingAction.request.email}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-[10px] border-t border-border-subtle bg-surface px-[22px] py-[14px]">
              <button
                type="button"
                className="inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-border-default bg-surface px-[14px] py-0 text-[13px] font-medium leading-none text-text-primary"
                onClick={() => setPendingAction(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={
                  pendingAction.action === 'approved'
                    ? 'inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-navy bg-navy px-[14px] py-0 text-[13px] font-medium leading-none text-[var(--navy-foreground)]'
                    : 'inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-[oklch(53%_0.2_25)] bg-[oklch(53%_0.2_25)] px-[14px] py-0 text-[13px] font-medium leading-none text-white'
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
