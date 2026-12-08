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

    return (
      <section>
        <div className="page-header">
          <div className="page-title-row">
            <button
              type="button"
              className="back-chevron-btn"
              onClick={() => setSelectedMemberId(null)}
              aria-label="Back to Active Members"
              title="Back to Active Members"
            >
              <ChevronLeft size={23} strokeWidth={1.75} />
            </button>
            <h1 className="page-title">{user.name}</h1>
          </div>
        </div>

        <div className="org-detail-stack">
          <div className="detail-section">
            <h2 className="detail-section-title">Account Details</h2>
            <div className="surface-card detail-card-pad account-details-card">
              <div className="account-details-fields-grid">
                <div className="meta-item">
                  <span className="meta-label">Full name</span>
                  <span className="meta-value">{user.name}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Email</span>
                  <span className="meta-value">{user.email}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Designation</span>
                  <span className="meta-value">{user.role}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Organization</span>
                  <span className="meta-value">{organization.name}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Location</span>
                  <span className="meta-value">{user.location}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Last Active</span>
                  <span className="meta-value">{user.lastActive}</span>
                </div>
              </div>

              <div className="account-details-divider" aria-hidden="true" />

              <TokenUsageChartCard
                usedTokens={user.usedTokens}
                userId={user.id}
              />
            </div>
          </div>

          <div className="detail-section">
            <div className="user-section-tabs-row">
              <div
                className="segmented-tabs"
                role="tablist"
                aria-label="Member documents"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'knowledge-packs'}
                  className={`segmented-tab ${
                    activeTab === 'knowledge-packs' ? 'active' : ''
                  }`}
                  onClick={() => setActiveTab('knowledge-packs')}
                >
                  Knowledge packs
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'library'}
                  className={`segmented-tab ${
                    activeTab === 'library' ? 'active' : ''
                  }`}
                  onClick={() => setActiveTab('library')}
                >
                  Library
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'saved-items'}
                  className={`segmented-tab ${
                    activeTab === 'saved-items' ? 'active' : ''
                  }`}
                  onClick={() => setActiveTab('saved-items')}
                >
                  Saved items
                </button>
              </div>
            </div>

            {activeTab === 'knowledge-packs' && (
              <div className="list-card">
                {user.purchasedPacks.length === 0 ? (
                  <div className="empty-state">
                    No knowledge packs purchased by this member yet.
                  </div>
                ) : (
                  user.purchasedPacks.map((pack) => (
                    <div key={pack.id} className="list-row pack-row">
                      <div className="pack-left">
                        <PdfFileIcon />
                        <div className="pack-info">
                          <span className="pack-title">{pack.title}</span>
                          <span className="pack-description">
                            {pack.description}
                          </span>
                        </div>
                      </div>
                      <span className="pack-pages">{pack.pages} pages</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'library' && (
              <div className="list-card">
                {user.libraryItems.length === 0 ? (
                  <div className="empty-state">
                    No library PDFs generated by this member yet.
                  </div>
                ) : (
                  user.libraryItems.map((item) => (
                    <div key={item.id} className="list-row pack-row">
                      <div className="pack-left">
                        <PdfFileIcon />
                        <div className="pack-info">
                          <span className="pack-title">{item.title}</span>
                          <span className="pack-description">
                            {item.category} | {item.pages} pages
                          </span>
                        </div>
                      </div>
                      <div className="meta-item library-generated">
                        <span className="meta-label">Generated</span>
                        <span className="meta-value">{item.generatedAt}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'saved-items' && (
              <div className="list-card">
                {user.savedItems.length === 0 ? (
                  <div className="empty-state">
                    No saved items for this member yet.
                  </div>
                ) : (
                  user.savedItems.map((item) => (
                    <div key={item.id} className="list-row pack-row">
                      <div className="pack-left">
                        <span
                          className="saved-bookmark-icon"
                          aria-hidden="true"
                        >
                          <Bookmark
                            size={16}
                            strokeWidth={1.75}
                            fill="currentColor"
                          />
                        </span>
                        <div className="pack-info">
                          <span className="pack-title">{item.title}</span>
                          <span className="pack-description">
                            {item.description}
                          </span>
                        </div>
                      </div>
                      <span className="pack-pages">{item.savedAt}</span>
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
      <div className="page-header">
        <div>
          <h1 className="page-title">Active Members</h1>
        </div>

        <div className="page-header-actions">
          <div className="header-search">
            <SearchInput
              id="active-members-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search members by name, email, org..."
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

      <div className="list-card">
        {visibleMembers.length === 0 ? (
          <div className="empty-state">
            {activeMembers.length === 0
              ? 'No active members found.'
              : 'No matching active members found.'}
          </div>
        ) : (
          visibleMembers.map(({ organization, user }) => (
            <button
              key={user.id}
              type="button"
              className="list-row clickable-row"
              onClick={() => {
                setSelectedMemberId(user.id);
                setActiveTab('knowledge-packs');
              }}
            >
              <div className="request-info">
                <div className="active-member-row-grid">
                  <div className="member-header-stack">
                    <span className="request-name">{user.name}</span>
                    <span className="request-role">{user.role}</span>
                  </div>

                  <div className="meta-item">
                    <span className="meta-label">Email</span>
                    <span className="meta-value">{user.email}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Organization</span>
                    <span className="meta-value">{organization.name}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Last active</span>
                    <span className="meta-value">{user.lastActive}</span>
                  </div>
                </div>
              </div>

              <div className="member-tokens-box">
                <span className="meta-label">Used tokens</span>
                <span className="meta-value member-tokens-value">
                  {user.usedTokens}
                </span>
              </div>

              <span className="row-chevron-action">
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
