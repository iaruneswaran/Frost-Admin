import { useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Organization, OrganizationUser } from '../types';
import { FilterSelect } from './FilterSelect';
import { PdfFileIcon } from './PdfFileIcon';
import { SearchInput } from './SearchInput';
import { TokenUsageChartCard } from './TokenUsageChartCard';

interface ActiveMemberEntry {
  organization: Organization;
  user: OrganizationUser;
}

interface ActiveMembersViewProps {
  organizations: Organization[];
}

export function ActiveMembersView({ organizations }: ActiveMembersViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [orgFilter, setOrgFilter] = useState('all');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    'knowledge-packs' | 'library' | 'saved-items'
  >('knowledge-packs');

  const activeMembers: ActiveMemberEntry[] = organizations.flatMap((org) =>
    org.users
      .filter((user) => user.status === 'Active')
      .map((user) => ({
        organization: org,
        user,
      })),
  );

  const selectedEntry =
    activeMembers.find((entry) => entry.user.id === selectedMemberId) ?? null;

  if (selectedEntry) {
    const { organization, user } = selectedEntry;

    const listCardCls =
      'overflow-hidden rounded-[var(--radius-lg)] border-0 bg-surface shadow-[var(--shadow-card)]';
    const packRowCls =
      'flex items-center justify-between gap-[18px] border-b border-border-subtle px-[18px] py-3 last:border-b-0 max-md:flex-col max-md:items-stretch';

    return (
      <section>
        <div className="mb-4 flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <div className="flex min-h-9 items-center gap-[6px]">
            <button
              type="button"
              className="-ml-[10px] inline-flex h-[32px] w-[32px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] border-0 bg-transparent p-0 text-text-secondary transition-colors duration-150 hover:text-text-primary"
              onClick={() => setSelectedMemberId(null)}
              aria-label="Back to Active Members"
              title="Back to Active Members"
            >
              <ChevronLeft size={23} strokeWidth={1.75} />
            </button>
            <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
              {user.name}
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
                    {user.name}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">Email</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {user.email}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">
                    Designation
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {user.role}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">
                    Organization
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {organization.name}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">Location</span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {user.location}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-[2px]">
                  <span className="text-[11px] text-text-muted">
                    Last Active
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-text-primary">
                    {user.lastActive}
                  </span>
                </div>
              </div>

              <div
                className="w-px shrink-0 bg-border-subtle max-[1024px]:h-px max-[1024px]:w-full"
                aria-hidden="true"
              />

              <TokenUsageChartCard
                usedTokens={user.usedTokens}
                userId={user.id}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center">
              <div
                className="inline-flex h-auto items-center gap-[2px] rounded-full border border-border-subtle bg-subtle p-[3px]"
                role="tablist"
                aria-label="Member documents"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'knowledge-packs'}
                  className={`inline-flex h-[32px] cursor-pointer items-center gap-[5px] whitespace-nowrap rounded-full border-0 px-[14px] text-[12.5px] font-medium hover:text-text-primary ${
                    activeTab === 'knowledge-packs'
                      ? 'bg-surface text-text-primary'
                      : 'bg-transparent text-text-muted'
                  }`}
                  onClick={() => setActiveTab('knowledge-packs')}
                >
                  Knowledge packs
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'library'}
                  className={`inline-flex h-[32px] cursor-pointer items-center gap-[5px] whitespace-nowrap rounded-full border-0 px-[14px] text-[12.5px] font-medium hover:text-text-primary ${
                    activeTab === 'library'
                      ? 'bg-surface text-text-primary'
                      : 'bg-transparent text-text-muted'
                  }`}
                  onClick={() => setActiveTab('library')}
                >
                  Library
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'saved-items'}
                  className={`inline-flex h-[32px] cursor-pointer items-center gap-[5px] whitespace-nowrap rounded-full border-0 px-[14px] text-[12.5px] font-medium hover:text-text-primary ${
                    activeTab === 'saved-items'
                      ? 'bg-surface text-text-primary'
                      : 'bg-transparent text-text-muted'
                  }`}
                  onClick={() => setActiveTab('saved-items')}
                >
                  Saved items
                </button>
              </div>
            </div>

            {activeTab === 'knowledge-packs' && (
              <div className={listCardCls}>
                {user.purchasedPacks.length === 0 ? (
                  <div className="px-6 py-12 text-center text-[13.5px] text-text-muted">
                    No knowledge packs purchased by this member yet.
                  </div>
                ) : (
                  user.purchasedPacks.map((pack) => (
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

            {activeTab === 'library' && (
              <div className={listCardCls}>
                {user.libraryItems.length === 0 ? (
                  <div className="px-6 py-12 text-center text-[13.5px] text-text-muted">
                    No library PDFs generated by this member yet.
                  </div>
                ) : (
                  user.libraryItems.map((item) => (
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

            {activeTab === 'saved-items' && (
              <div className={listCardCls}>
                {user.savedItems.length === 0 ? (
                  <div className="px-6 py-12 text-center text-[13.5px] text-text-muted">
                    No saved items for this member yet.
                  </div>
                ) : (
                  user.savedItems.map((item) => (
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

  const organizationOptions = organizations.map((org) => ({
    value: org.id,
    label: org.name,
  }));

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleMembers = activeMembers.filter(({ organization, user }) => {
    if (orgFilter !== 'all' && organization.id !== orgFilter) return false;
    if (!normalizedQuery) return true;

    return [
      user.name,
      user.role,
      user.email,
      user.location,
      organization.name,
    ].some((field) => field.toLowerCase().includes(normalizedQuery));
  });

  return (
    <section>
      <div className="mb-4 flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div>
          <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
            Active Members
          </h1>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-md:ml-0 max-md:w-full max-md:justify-start">
          <div className="w-[220px] shrink-0 max-md:w-full">
            <SearchInput
              id="active-members-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search members by name, email, org..."
              variant="header"
            />
          </div>

          <FilterSelect
            ariaLabel="Filter active members by organization"
            value={orgFilter}
            onChange={setOrgFilter}
            options={[
              { value: 'all', label: 'All organizations' },
              ...organizationOptions,
            ]}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-[var(--radius-lg)] border-0 bg-surface shadow-[var(--shadow-card)]">
        {visibleMembers.length === 0 ? (
          <div className="px-6 py-12 text-center text-[13.5px] text-text-muted">
            {activeMembers.length === 0
              ? 'No active members found.'
              : 'No matching active members found.'}
          </div>
        ) : (
          visibleMembers.map(({ organization, user }) => (
            <button
              key={user.id}
              type="button"
              className="group/row flex w-full cursor-pointer items-center justify-between gap-[18px] border-x-0 border-t-0 border-b border-border-subtle bg-transparent px-[18px] py-[14px] text-left transition-colors duration-150 last:border-b-0 hover:bg-[oklch(97.8%_0.01_255)] max-md:flex-col max-md:items-stretch"
              onClick={() => {
                setSelectedMemberId(user.id);
                setActiveTab('knowledge-packs');
              }}
            >
              <div className="min-w-0 flex-1">
                <div className="grid max-w-[920px] grid-cols-[minmax(0,1.15fr)_minmax(0,1.45fr)_minmax(0,1.15fr)_minmax(0,0.95fr)] items-center gap-x-5 gap-y-3 max-[1024px]:grid-cols-2 max-[1024px]:gap-x-8 max-[1024px]:gap-y-3 max-md:grid-cols-1 max-md:gap-3">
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
                      Organization
                    </span>
                    <span className="truncate text-[12.5px] font-medium text-text-primary">
                      {organization.name}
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
                </div>
              </div>

              <div className="ml-auto flex min-w-[108px] shrink-0 flex-col items-start gap-[2px] rounded-[var(--radius-md)] border border-[#dbe7fb] bg-[#f4f8ff] px-[14px] py-[9px] text-left transition-[background-color,border-color] duration-150 group-hover/row:border-[#bfd7fc] group-hover/row:bg-[#ebf3ff] max-md:ml-0">
                <span className="whitespace-nowrap text-[11px] text-text-muted">
                  Used tokens
                </span>
                <span className="truncate text-[13.5px] font-semibold text-[#0b66e4] tabular-nums">
                  {user.usedTokens}
                </span>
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
