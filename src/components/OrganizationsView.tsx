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

  // Level 3: User Details, Purchased Knowledge Packs & Activity
  if (selectedOrg && selectedUser) {
    return (
      <section>
        <div className="page-header">
          <div className="page-title-row">
            <button
              type="button"
              className="back-chevron-btn"
              onClick={() => setSelectedUserId(null)}
              aria-label={`Back to ${selectedOrg.name}`}
              title={`Back to ${selectedOrg.name}`}
            >
              <ChevronLeft size={23} strokeWidth={1.75} />
            </button>
            <h1 className="page-title">{selectedUser.name}</h1>
          </div>
        </div>

        <div className="org-detail-stack">
          <div className="detail-section">
            <h2 className="detail-section-title">Account Details</h2>
            <div className="surface-card detail-card-pad account-details-card">
              <div className="account-details-fields-grid">
                <div className="meta-item">
                  <span className="meta-label">Full name</span>
                  <span className="meta-value">{selectedUser.name}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Email</span>
                  <span className="meta-value">{selectedUser.email}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Designation</span>
                  <span className="meta-value">{selectedUser.role}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Organization</span>
                  <span className="meta-value">{selectedOrg.name}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Plan</span>
                  <span className="meta-value">{selectedOrg.planName}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Last Active</span>
                  <span className="meta-value">{selectedUser.lastActive}</span>
                </div>
              </div>

              <div className="account-details-divider" aria-hidden="true" />

              <TokenUsageChartCard
                usedTokens={selectedUser.usedTokens}
                userId={selectedUser.id}
              />
            </div>
          </div>

          <div className="detail-section">
            <div className="user-section-tabs-row">
              <div
                className="segmented-tabs"
                role="tablist"
                aria-label="User documents"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeUserTab === 'knowledge-packs'}
                  className={`segmented-tab ${
                    activeUserTab === 'knowledge-packs' ? 'active' : ''
                  }`}
                  onClick={() => setActiveUserTab('knowledge-packs')}
                >
                  Knowledge packs
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeUserTab === 'library'}
                  className={`segmented-tab ${
                    activeUserTab === 'library' ? 'active' : ''
                  }`}
                  onClick={() => setActiveUserTab('library')}
                >
                  Library
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeUserTab === 'saved-items'}
                  className={`segmented-tab ${
                    activeUserTab === 'saved-items' ? 'active' : ''
                  }`}
                  onClick={() => setActiveUserTab('saved-items')}
                >
                  Saved items
                </button>
              </div>
            </div>

            {activeUserTab === 'knowledge-packs' && (
              <div className="list-card">
                {selectedUser.purchasedPacks.length === 0 ? (
                  <div className="empty-state">
                    No knowledge packs purchased by this user yet.
                  </div>
                ) : (
                  selectedUser.purchasedPacks.map((pack) => (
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

            {activeUserTab === 'library' && (
              <div className="list-card">
                {selectedUser.libraryItems.length === 0 ? (
                  <div className="empty-state">
                    No library PDFs generated by this user yet.
                  </div>
                ) : (
                  selectedUser.libraryItems.map((item) => (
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

            {activeUserTab === 'saved-items' && (
              <div className="list-card">
                {selectedUser.savedItems.length === 0 ? (
                  <div className="empty-state">
                    No saved items for this user yet.
                  </div>
                ) : (
                  selectedUser.savedItems.map((item) => (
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
        <div className="page-header">
          <div className="page-title-row">
            <button
              type="button"
              className="back-chevron-btn"
              onClick={() => {
                setSelectedOrgId(null);
                setUserSearch('');
              }}
              aria-label="Back to Organizations"
              title="Back to Organizations"
            >
              <ChevronLeft size={23} strokeWidth={1.75} />
            </button>
            <h1 className="page-title">{selectedOrg.name}</h1>
          </div>
        </div>

        <div className="org-detail-stack">
          <div className="detail-section">
            <h2 className="detail-section-title">Account Details</h2>
            <div className="surface-card detail-card-pad account-details-card">
              <div className="account-details-fields-grid">
                <div className="meta-item">
                  <span className="meta-label">Organization</span>
                  <span className="meta-value">{selectedOrg.name}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Industry</span>
                  <span className="meta-value">{selectedOrg.industry}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Plan</span>
                  <span className="meta-value">{selectedOrg.planName}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Employees</span>
                  <span className="meta-value">
                    {selectedOrg.employeesCount} employees
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Country</span>
                  <span className="meta-value">{selectedOrg.country}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Created</span>
                  <span className="meta-value">{selectedOrg.createdAt}</span>
                </div>
              </div>

              <div className="account-details-divider" aria-hidden="true" />

              <TokenUsageChartCard
                usedTokens={selectedOrg.creditsUsed}
                userId={selectedOrg.id}
                totalLabel="Available Credits"
                totalValue={selectedOrg.availableCredits}
                periodLabel="Credits Used"
              />
            </div>
          </div>

          <div className="detail-section">
            <div className="user-section-tabs-row">
              <div
                className="segmented-tabs"
                role="tablist"
                aria-label="Organization sections"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeOrgTab === 'users'}
                  className={`segmented-tab ${
                    activeOrgTab === 'users' ? 'active' : ''
                  }`}
                  onClick={() => setActiveOrgTab('users')}
                >
                  Users
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeOrgTab === 'knowledge-packs'}
                  className={`segmented-tab ${
                    activeOrgTab === 'knowledge-packs' ? 'active' : ''
                  }`}
                  onClick={() => setActiveOrgTab('knowledge-packs')}
                >
                  Knowledge packs
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeOrgTab === 'library'}
                  className={`segmented-tab ${
                    activeOrgTab === 'library' ? 'active' : ''
                  }`}
                  onClick={() => setActiveOrgTab('library')}
                >
                  Library
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeOrgTab === 'saved-items'}
                  className={`segmented-tab ${
                    activeOrgTab === 'saved-items' ? 'active' : ''
                  }`}
                  onClick={() => setActiveOrgTab('saved-items')}
                >
                  Saved items
                </button>
              </div>

              {activeOrgTab === 'users' && (
                <div className="header-search">
                  <SearchInput
                    id="org-users-search"
                    value={userSearch}
                    onChange={setUserSearch}
                    placeholder="Search users by name, role, email..."
                  />
                </div>
              )}
            </div>

            {activeOrgTab === 'users' && (
              <div className="list-card">
                {visibleUsers.length === 0 ? (
                  <div className="empty-state">No matching users found.</div>
                ) : (
                  visibleUsers.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      className="list-row clickable-row"
                      onClick={() => {
                        setSelectedUserId(user.id);
                        setActiveUserTab('knowledge-packs');
                      }}
                    >
                      <div className="request-info">
                        <div className="org-orguser-grid">
                          <div className="member-header-stack">
                            <span className="request-name">{user.name}</span>
                            <span className="request-role">{user.role}</span>
                          </div>

                          <div className="meta-item">
                            <span className="meta-label">Email</span>
                            <span className="meta-value">{user.email}</span>
                          </div>
                          <div className="meta-item">
                            <span className="meta-label">Last active</span>
                            <span className="meta-value">
                              {user.lastActive}
                            </span>
                          </div>
                          <div className="meta-item">
                            <span className="meta-label">Used tokens</span>
                            <span className="meta-value">
                              {user.usedTokens}
                            </span>
                          </div>
                          <div className="meta-item">
                            <span className="meta-label">Knowledge packs</span>
                            <span className="meta-value">
                              {user.purchasedPacks.length} purchased
                            </span>
                          </div>
                        </div>
                      </div>

                      <span className="row-chevron-action">
                        <span>View details</span>
                        <ChevronRight size={15} strokeWidth={1.75} />
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}

            {activeOrgTab === 'knowledge-packs' && (
              <div className="list-card">
                {orgPacks.length === 0 ? (
                  <div className="empty-state">
                    No knowledge packs purchased in this organization yet.
                  </div>
                ) : (
                  orgPacks.map((pack, idx) => (
                    <div
                      key={`${pack.id}-${pack.memberName}-${idx}`}
                      className="list-row pack-row"
                    >
                      <div className="pack-left">
                        <PdfFileIcon />
                        <div className="pack-info">
                          <span className="pack-title">{pack.title}</span>
                          <span className="pack-description">
                            {pack.description}
                          </span>
                        </div>
                      </div>
                      <span className="pack-pages">
                        {pack.memberName} · {pack.pages} pages
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeOrgTab === 'library' && (
              <div className="list-card">
                {orgLibraryItems.length === 0 ? (
                  <div className="empty-state">
                    No library PDFs generated in this organization yet.
                  </div>
                ) : (
                  orgLibraryItems.map((item, idx) => (
                    <div
                      key={`${item.id}-${item.memberName}-${idx}`}
                      className="list-row pack-row"
                    >
                      <div className="pack-left">
                        <PdfFileIcon />
                        <div className="pack-info">
                          <span className="pack-title">{item.title}</span>
                          <span className="pack-description">
                            {item.category} | {item.pages} pages |{' '}
                            {item.memberName}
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

            {activeOrgTab === 'saved-items' && (
              <div className="list-card">
                {orgSavedItems.length === 0 ? (
                  <div className="empty-state">
                    No saved items in this organization yet.
                  </div>
                ) : (
                  orgSavedItems.map((item, idx) => (
                    <div
                      key={`${item.id}-${item.memberName}-${idx}`}
                      className="list-row pack-row"
                    >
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
                      <span className="pack-pages">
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
      <div className="page-header">
        <div>
          <h1 className="page-title">Organizations</h1>
        </div>

        <div className="page-header-actions">
          <div className="header-search">
            <SearchInput
              id="organizations-search"
              value={orgSearch}
              onChange={setOrgSearch}
              placeholder="Search organizations by name, country..."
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

      <div className="list-card">
        {visibleOrganizations.length === 0 ? (
          <div className="empty-state">No matching organizations found.</div>
        ) : (
          visibleOrganizations.map((org) => (
            <button
              key={org.id}
              type="button"
              className="list-row clickable-row"
              onClick={() => {
                setSelectedOrgId(org.id);
                setSelectedUserId(null);
                setActiveOrgTab('users');
                setUserSearch('');
              }}
            >
              <div className="request-info">
                <div className="org-meta-grid">
                  <div className="meta-item">
                    <span className="meta-label">Organization</span>
                    <span className="meta-value organization-request-name">
                      {org.name}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Plan</span>
                    <span className="meta-value">{org.planName}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Users</span>
                    <span className="meta-value">{org.users.length} users</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Employees</span>
                    <span className="meta-value">
                      {org.employeesCount} employees
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Country</span>
                    <span className="meta-value">{org.country}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Created</span>
                    <span className="meta-value">{org.createdAt}</span>
                  </div>
                </div>
              </div>

              <div className="org-credits-box">
                <div className="meta-item">
                  <span className="meta-label">Available Credits</span>
                  <span className="meta-value org-credits-value">
                    {org.availableCredits}
                  </span>
                </div>
                <div className="org-credits-divider" aria-hidden="true" />
                <div className="meta-item">
                  <span className="meta-label">Credits Used</span>
                  <span className="meta-value org-credits-value">
                    {org.creditsUsed}
                  </span>
                </div>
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
