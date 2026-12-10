import { useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Organization } from '../types';
import { FilterSelect } from './FilterSelect';
import { PdfFileIcon } from './PdfFileIcon';
import { SearchInput } from './SearchInput';
import { TokenUsageChartCard } from './TokenUsageChartCard';

interface OrganizationsViewProps {
  organizations: Organization[];
}

export function OrganizationsView({
  organizations,
}: OrganizationsViewProps) {
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const [orgSearch, setOrgSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('all');

  const [userSearch, setUserSearch] = useState('');
  const [activeOrgTab, setActiveOrgTab] = useState<
    'users' | 'knowledge-packs' | 'library' | 'saved-items'
  >('users');
  const [activeUserTab, setActiveUserTab] = useState<
    'knowledge-packs' | 'library' | 'saved-items'
  >('knowledge-packs');

  const selectedOrg =
    organizations.find((org) => org.id === selectedOrgId) ?? null;

  const selectedUser =
    selectedOrg?.users.find((user) => user.id === selectedUserId) ?? null;

  const listCardCls =
    'overflow-hidden rounded-[var(--radius-lg)] border-0 bg-surface shadow-[var(--shadow-card)]';
  const packRowCls =
    'flex items-center justify-between gap-[18px] border-b border-border-subtle px-[18px] py-3 last:border-b-0 max-md:flex-col max-md:items-stretch';
  const emptyStateCls =
    'px-6 py-12 text-center text-[13.5px] text-text-muted';
  const segTabCls = (active: boolean) =>
    `inline-flex h-[32px] cursor-pointer items-center gap-[5px] whitespace-nowrap rounded-full border-0 px-[14px] text-[12.5px] font-medium hover:text-text-primary ${
      active ? 'bg-surface text-text-primary' : 'bg-transparent text-text-muted'
    }`;

  // Level 3: User Details, Purchased Knowledge Packs & Activity
  if (selectedOrg && selectedUser) {
    return (
      <section>
        <div className="mb-4 flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <div className="flex min-h-9 items-center gap-[6px]">
            <button
              type="button"
              className="-ml-1 inline-flex shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-secondary transition-colors duration-150 hover:text-text-primary"
              onClick={() => setSelectedUserId(null)}
              aria-label={`Back to ${selectedOrg.name}`}
              title={`Back to ${selectedOrg.name}`}
            >
              <ChevronLeft size={23} strokeWidth={1.75} />
            </button>
            <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
              {selectedUser.name}
            </h1>
          </div>
        </div>

        <div className="flex flex-col gap-[18px]">
          <div className="flex flex-col gap-2">
            <h2 className="m-0 text-[13px] font-semibold text-text-primary">
              Account Details
            </h2>
            <div className="flex items-stretch justify-between gap-6 rounded-[var(--radius-lg)] border-0 bg-surface px-[22px] py-[18px] shadow-[var(--shadow-card)] max-[1024px]:flex-col max-[1024px]:gap-4">
              <div className="grid min-w-0 flex-1 grid-cols-3 content-center gap-x-7 gap-y-4 max-[960px]:grid-cols-2 max-[960px]:gap-x-8 max-[960px]:gap-y-3 max-md:grid-cols-1 max-md:gap-3">
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">Full name</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedUser.name}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">Email</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedUser.email}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">
                    Designation
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedUser.role}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">
                    Organization
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedOrg.name}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">Plan</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedOrg.planName}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">
                    Last Active
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedUser.lastActive}
                  </span>
                </div>
              </div>

              <div
                className="w-px shrink-0 bg-border-subtle max-[1024px]:h-px max-[1024px]:w-full"
                aria-hidden="true"
              />

              <TokenUsageChartCard
                usedTokens={selectedUser.usedTokens}
                userId={selectedUser.id}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="inline-flex h-auto items-center gap-[2px] rounded-full border border-border-subtle bg-subtle p-[3px]"
                role="tablist"
                aria-label="User documents"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeUserTab === 'knowledge-packs'}
                  className={segTabCls(activeUserTab === 'knowledge-packs')}
                  onClick={() => setActiveUserTab('knowledge-packs')}
                >
                  Knowledge packs
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeUserTab === 'library'}
                  className={segTabCls(activeUserTab === 'library')}
                  onClick={() => setActiveUserTab('library')}
                >
                  Library
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeUserTab === 'saved-items'}
                  className={segTabCls(activeUserTab === 'saved-items')}
                  onClick={() => setActiveUserTab('saved-items')}
                >
                  Saved items
                </button>
              </div>
            </div>

            {activeUserTab === 'knowledge-packs' && (
              <div className={listCardCls}>
                {selectedUser.purchasedPacks.length === 0 ? (
                  <div className={emptyStateCls}>
                    No knowledge packs purchased by this user yet.
                  </div>
                ) : (
                  selectedUser.purchasedPacks.map((pack) => (
                    <div key={pack.id} className={packRowCls}>
                      <div className="flex min-w-0 items-center gap-[14px]">
                        <PdfFileIcon />
                        <div className="flex min-w-0 flex-col gap-[2px]">
                          <span className="text-[14px] font-semibold leading-[1.45] text-text-primary">
                            {pack.title}
                          </span>
                          <span className="text-[12.5px] font-medium leading-[1.45] text-text-primary">
                            {pack.description}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-[12px] text-text-muted tabular-nums max-md:self-end">
                        {pack.pages} pages
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeUserTab === 'library' && (
              <div className={listCardCls}>
                {selectedUser.libraryItems.length === 0 ? (
                  <div className={emptyStateCls}>
                    No library PDFs generated by this user yet.
                  </div>
                ) : (
                  selectedUser.libraryItems.map((item) => (
                    <div key={item.id} className={packRowCls}>
                      <div className="flex min-w-0 items-center gap-[14px]">
                        <PdfFileIcon />
                        <div className="flex min-w-0 flex-col gap-[2px]">
                          <span className="text-[14px] font-semibold leading-[1.45] text-text-primary">
                            {item.title}
                          </span>
                          <span className="text-[12.5px] font-medium leading-[1.45] text-text-primary">
                            {item.category} | {item.pages} pages
                          </span>
                        </div>
                      </div>
                      <div className="flex min-w-0 shrink-0 flex-col items-end gap-[2px] text-right max-md:self-end">
                        <span className="text-[11px] text-text-muted">
                          Generated
                        </span>
                        <span className="truncate text-[12.5px] font-medium text-text-primary">
                          {item.generatedAt}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeUserTab === 'saved-items' && (
              <div className={listCardCls}>
                {selectedUser.savedItems.length === 0 ? (
                  <div className={emptyStateCls}>
                    No saved items for this user yet.
                  </div>
                ) : (
                  selectedUser.savedItems.map((item) => (
                    <div key={item.id} className={packRowCls}>
                      <div className="flex min-w-0 items-center gap-[14px]">
                        <span
                          className="inline-flex w-[30px] shrink-0 items-center justify-center text-brand"
                          aria-hidden="true"
                        >
                          <Bookmark
                            size={16}
                            strokeWidth={1.75}
                            fill="currentColor"
                          />
                        </span>
                        <div className="flex min-w-0 flex-col gap-[2px]">
                          <span className="text-[14px] font-semibold leading-[1.45] text-text-primary">
                            {item.title}
                          </span>
                          <span className="text-[12.5px] font-medium leading-[1.45] text-text-primary">
                            {item.description}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-[12px] text-text-muted tabular-nums max-md:self-end">
                        {item.savedAt}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Level 2: Organization Account Details & Tabs (Users, Knowledge packs, Library, Saved items)
  if (selectedOrg) {
    const normalizedUserQuery = userSearch.trim().toLowerCase();
    const visibleUsers = normalizedUserQuery
      ? selectedOrg.users.filter((user) =>
          [user.name, user.role, user.email, user.location].some((field) =>
            field.toLowerCase().includes(normalizedUserQuery),
          ),
        )
      : selectedOrg.users;

    const orgPacks = selectedOrg.users.flatMap((user) =>
      user.purchasedPacks.map((pack) => ({
        ...pack,
        memberName: user.name,
      })),
    );
    const orgLibraryItems = selectedOrg.users.flatMap((user) =>
      user.libraryItems.map((item) => ({
        ...item,
        memberName: user.name,
      })),
    );
    const orgSavedItems = selectedOrg.users.flatMap((user) =>
      user.savedItems.map((item) => ({
        ...item,
        memberName: user.name,
      })),
    );

    return (
      <section>
        <div className="mb-4 flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <div className="flex min-h-9 items-center gap-[6px]">
            <button
              type="button"
              className="-ml-1 inline-flex shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-secondary transition-colors duration-150 hover:text-text-primary"
              onClick={() => {
                setSelectedOrgId(null);
                setUserSearch('');
              }}
              aria-label="Back to Organizations"
              title="Back to Organizations"
            >
              <ChevronLeft size={23} strokeWidth={1.75} />
            </button>
            <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
              {selectedOrg.name}
            </h1>
          </div>
        </div>

        <div className="flex flex-col gap-[18px]">
          <div className="flex flex-col gap-2">
            <h2 className="m-0 text-[13px] font-semibold text-text-primary">
              Account Details
            </h2>
            <div className="flex items-stretch justify-between gap-6 rounded-[var(--radius-lg)] border-0 bg-surface px-[22px] py-[18px] shadow-[var(--shadow-card)] max-[1024px]:flex-col max-[1024px]:gap-4">
              <div className="grid min-w-0 flex-1 grid-cols-3 content-center gap-x-7 gap-y-4 max-[960px]:grid-cols-2 max-[960px]:gap-x-8 max-[960px]:gap-y-3 max-md:grid-cols-1 max-md:gap-3">
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">
                    Organization
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedOrg.name}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">Industry</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedOrg.industry}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">Plan</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedOrg.planName}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">Employees</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedOrg.employeesCount} employees
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">Country</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedOrg.country}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">Created</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {selectedOrg.createdAt}
                  </span>
                </div>
              </div>

              <div
                className="w-px shrink-0 bg-border-subtle max-[1024px]:h-px max-[1024px]:w-full"
                aria-hidden="true"
              />

              <TokenUsageChartCard
                usedTokens={selectedOrg.creditsUsed}
                userId={selectedOrg.id}
                totalLabel="Available Credits"
                totalValue={selectedOrg.availableCredits}
                periodLabel="Credits Used"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="inline-flex h-auto items-center gap-[2px] rounded-full border border-border-subtle bg-subtle p-[3px]"
                role="tablist"
                aria-label="Organization sections"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeOrgTab === 'users'}
                  className={segTabCls(activeOrgTab === 'users')}
                  onClick={() => setActiveOrgTab('users')}
                >
                  Users
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeOrgTab === 'knowledge-packs'}
                  className={segTabCls(activeOrgTab === 'knowledge-packs')}
                  onClick={() => setActiveOrgTab('knowledge-packs')}
                >
                  Knowledge packs
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeOrgTab === 'library'}
                  className={segTabCls(activeOrgTab === 'library')}
                  onClick={() => setActiveOrgTab('library')}
                >
                  Library
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeOrgTab === 'saved-items'}
                  className={segTabCls(activeOrgTab === 'saved-items')}
                  onClick={() => setActiveOrgTab('saved-items')}
                >
                  Saved items
                </button>
              </div>

              {activeOrgTab === 'users' && (
                <div className="w-[220px] shrink-0 max-md:w-full">
                  <SearchInput
                    id="org-users-search"
                    value={userSearch}
                    onChange={setUserSearch}
                    placeholder="Search users by name, role, email..."
                    variant="header"
                  />
                </div>
              )}
            </div>

            {activeOrgTab === 'users' && (
              <div className={listCardCls}>
                {visibleUsers.length === 0 ? (
                  <div className={emptyStateCls}>No matching users found.</div>
                ) : (
                  visibleUsers.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      className="group/row flex w-full cursor-pointer items-center justify-between gap-[18px] border-x-0 border-t-0 border-b border-border-subtle bg-transparent px-[18px] py-[14px] text-left transition-colors duration-150 last:border-b-0 hover:bg-[oklch(97.8%_0.01_255)] max-md:flex-col max-md:items-stretch"
                      onClick={() => {
                        setSelectedUserId(user.id);
                        setActiveUserTab('knowledge-packs');
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="grid max-w-[1140px] grid-cols-[minmax(0,1.15fr)_minmax(0,1.45fr)_minmax(0,0.95fr)_minmax(0,0.75fr)_minmax(0,0.9fr)] items-center gap-x-5 gap-y-3 max-[1024px]:grid-cols-2 max-[1024px]:gap-x-8 max-[1024px]:gap-y-3 max-md:grid-cols-1 max-md:gap-3">
                          <div className="flex min-w-0 flex-col items-start gap-[2px]">
                            <span className="max-w-full truncate text-[14px] font-semibold leading-[1.45] text-text-primary">
                              {user.name}
                            </span>
                            <span className="max-w-full truncate text-[11px] font-normal leading-[1.45] text-text-muted">
                              {user.role}
                            </span>
                          </div>

                          <div className="flex min-w-0 flex-col gap-[2px]">
                            <span className="whitespace-nowrap text-[11px] text-text-muted">
                              Email
                            </span>
                            <span className="truncate text-[12.5px] font-medium text-text-primary">
                              {user.email}
                            </span>
                          </div>
                          <div className="flex min-w-0 flex-col gap-[2px]">
                            <span className="whitespace-nowrap text-[11px] text-text-muted">
                              Last active
                            </span>
                            <span className="truncate text-[12.5px] font-medium text-text-primary">
                              {user.lastActive}
                            </span>
                          </div>
                          <div className="flex min-w-0 flex-col gap-[2px]">
                            <span className="whitespace-nowrap text-[11px] text-text-muted">
                              Used tokens
                            </span>
                            <span className="truncate text-[12.5px] font-medium text-text-primary">
                              {user.usedTokens}
                            </span>
                          </div>
                          <div className="flex min-w-0 flex-col gap-[2px]">
                            <span className="whitespace-nowrap text-[11px] text-text-muted">
                              Knowledge packs
                            </span>
                            <span className="truncate text-[12.5px] font-medium text-text-primary">
                              {user.purchasedPacks.length} purchased
                            </span>
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-[6px] whitespace-nowrap text-[13px] font-semibold text-brand group-hover/row:text-[oklch(34%_0.12_258)]">
                        <span>View details</span>
                        <ChevronRight size={15} strokeWidth={1.75} />
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}

            {activeOrgTab === 'knowledge-packs' && (
              <div className={listCardCls}>
                {orgPacks.length === 0 ? (
                  <div className={emptyStateCls}>
                    No knowledge packs purchased in this organization yet.
                  </div>
                ) : (
                  orgPacks.map((pack, idx) => (
                    <div
                      key={`${pack.id}-${pack.memberName}-${idx}`}
                      className={packRowCls}
                    >
                      <div className="flex min-w-0 items-center gap-[14px]">
                        <PdfFileIcon />
                        <div className="flex min-w-0 flex-col gap-[2px]">
                          <span className="text-[14px] font-semibold leading-[1.45] text-text-primary">
                            {pack.title}
                          </span>
                          <span className="text-[12.5px] font-medium leading-[1.45] text-text-primary">
                            {pack.description}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-[12px] text-text-muted tabular-nums max-md:self-end">
                        {pack.memberName} · {pack.pages} pages
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeOrgTab === 'library' && (
              <div className={listCardCls}>
                {orgLibraryItems.length === 0 ? (
                  <div className={emptyStateCls}>
                    No library PDFs generated in this organization yet.
                  </div>
                ) : (
                  orgLibraryItems.map((item, idx) => (
                    <div
                      key={`${item.id}-${item.memberName}-${idx}`}
                      className={packRowCls}
                    >
                      <div className="flex min-w-0 items-center gap-[14px]">
                        <PdfFileIcon />
                        <div className="flex min-w-0 flex-col gap-[2px]">
                          <span className="text-[14px] font-semibold leading-[1.45] text-text-primary">
                            {item.title}
                          </span>
                          <span className="text-[12.5px] font-medium leading-[1.45] text-text-primary">
                            {item.category} | {item.pages} pages |{' '}
                            {item.memberName}
                          </span>
                        </div>
                      </div>
                      <div className="flex min-w-0 shrink-0 flex-col items-end gap-[2px] text-right max-md:self-end">
                        <span className="text-[11px] text-text-muted">
                          Generated
                        </span>
                        <span className="truncate text-[12.5px] font-medium text-text-primary">
                          {item.generatedAt}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeOrgTab === 'saved-items' && (
              <div className={listCardCls}>
                {orgSavedItems.length === 0 ? (
                  <div className={emptyStateCls}>
                    No saved items in this organization yet.
                  </div>
                ) : (
                  orgSavedItems.map((item, idx) => (
                    <div
                      key={`${item.id}-${item.memberName}-${idx}`}
                      className={packRowCls}
                    >
                      <div className="flex min-w-0 items-center gap-[14px]">
                        <span
                          className="inline-flex w-[30px] shrink-0 items-center justify-center text-brand"
                          aria-hidden="true"
                        >
                          <Bookmark
                            size={16}
                            strokeWidth={1.75}
                            fill="currentColor"
                          />
                        </span>
                        <div className="flex min-w-0 flex-col gap-[2px]">
                          <span className="text-[14px] font-semibold leading-[1.45] text-text-primary">
                            {item.title}
                          </span>
                          <span className="text-[12.5px] font-medium leading-[1.45] text-text-primary">
                            {item.description}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-[12px] text-text-muted tabular-nums max-md:self-end">
                        {item.memberName} · {item.savedAt}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Level 1: Organizations List
  const plans = Array.from(
    new Set(organizations.map((org) => org.planName)),
  ).sort();
  const normalizedOrgQuery = orgSearch.trim().toLowerCase();

  const visibleOrganizations = organizations.filter((org) => {
    if (planFilter !== 'all' && org.planName !== planFilter) return false;
    if (!normalizedOrgQuery) return true;

    return [org.name, org.planName, org.country].some((field) =>
      field.toLowerCase().includes(normalizedOrgQuery),
    );
  });

  return (
    <section>
      <div className="mb-4 flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div>
          <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
            Organizations
          </h1>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-md:ml-0 max-md:w-full max-md:justify-start">
          <div className="w-[220px] shrink-0 max-md:w-full">
            <SearchInput
              id="organizations-search"
              value={orgSearch}
              onChange={setOrgSearch}
              placeholder="Search organizations by name, country..."
              variant="header"
            />
          </div>

          <FilterSelect
            ariaLabel="Filter organizations by plan"
            value={planFilter}
            onChange={setPlanFilter}
            options={[
              { value: 'all', label: 'All plans' },
              ...plans.map((planName) => ({
                value: planName,
                label: planName,
              })),
            ]}
          />
        </div>
      </div>

      <div className={listCardCls}>
        {visibleOrganizations.length === 0 ? (
          <div className={emptyStateCls}>No matching organizations found.</div>
        ) : (
          visibleOrganizations.map((org) => (
            <button
              key={org.id}
              type="button"
              className="group/row flex w-full cursor-pointer items-center justify-between gap-[18px] border-x-0 border-t-0 border-b border-border-subtle bg-transparent px-[18px] py-[14px] text-left transition-colors duration-150 last:border-b-0 hover:bg-[oklch(97.8%_0.01_255)] max-md:flex-col max-md:items-stretch"
              onClick={() => {
                setSelectedOrgId(org.id);
                setSelectedUserId(null);
                setActiveOrgTab('users');
                setUserSearch('');
              }}
            >
              <div className="min-w-0 flex-1">
                <div className="grid max-w-[860px] grid-cols-[minmax(0,1.35fr)_minmax(0,0.75fr)_minmax(0,0.7fr)_minmax(0,1.05fr)_minmax(0,0.8fr)_minmax(0,0.95fr)] items-center gap-x-4 gap-y-3 max-[1024px]:grid-cols-2 max-[1024px]:gap-x-8 max-[1024px]:gap-y-3 max-md:grid-cols-1 max-md:gap-3">
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Organization
                    </span>
                    <span className="truncate text-[14px] font-semibold leading-[1.45] text-text-primary">
                      {org.name}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Plan
                    </span>
                    <span className="truncate text-[12.5px] font-medium text-text-primary">
                      {org.planName}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Users
                    </span>
                    <span className="truncate text-[12.5px] font-medium text-text-primary">
                      {org.users.length} users
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Employees
                    </span>
                    <span className="truncate text-[12.5px] font-medium text-text-primary">
                      {org.employeesCount} employees
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Country
                    </span>
                    <span className="truncate text-[12.5px] font-medium text-text-primary">
                      {org.country}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-[2px]">
                    <span className="whitespace-nowrap text-[11px] text-text-muted">
                      Created
                    </span>
                    <span className="truncate text-[12.5px] font-medium text-text-primary">
                      {org.createdAt}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid shrink-0 grid-cols-[minmax(98px,auto)_1px_minmax(78px,auto)] items-center gap-[14px] rounded-[var(--radius-md)] border border-[#dbe7fb] bg-[#f4f8ff] px-[14px] py-[9px] transition-[background-color,border-color] duration-150 group-hover/row:border-[#bfd7fc] group-hover/row:bg-[#ebf3ff]">
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="whitespace-nowrap text-[11px] text-text-muted">
                    Available Credits
                  </span>
                  <span className="truncate text-[13.5px] font-semibold text-[#0b66e4] tabular-nums">
                    {org.availableCredits}
                  </span>
                </div>
                <div className="h-7 w-px bg-[#dbe7fb]" aria-hidden="true" />
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="whitespace-nowrap text-[11px] text-text-muted">
                    Credits Used
                  </span>
                  <span className="truncate text-[13.5px] font-semibold text-navy tabular-nums">
                    {org.creditsUsed}
                  </span>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-[6px] whitespace-nowrap text-[13px] font-semibold text-brand group-hover/row:text-[oklch(34%_0.12_258)]">
                <span>View details</span>
                <ChevronRight size={15} strokeWidth={1.75} />
              </span>
            </button>
          ))
        )}
      </div>
    </section>
  );
}
