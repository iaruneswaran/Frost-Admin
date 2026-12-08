import { useState, type FormEvent } from 'react';
import { Check, Pencil, Plus, X } from 'lucide-react';
import type { Agent, Plan } from '../types';
import { DynamicStringList } from './DynamicStringList';
import { SearchInput } from './SearchInput';
import { SlideDrawer } from './SlideDrawer';

interface PlansViewProps {
  plans: Plan[];
  agents: Agent[];
  onCreatePlan: (plan: Omit<Plan, 'id'>) => void;
  onUpdatePlan: (plan: Plan) => void;
}

const DEFAULT_PLAN_TIERS: Record<
  string,
  { yearlyPrice: string; tokens: string; yearlyTokens: string }
> = {
  'plan-basic': {
    yearlyPrice: '₹39,990',
    tokens: '50,000',
    yearlyTokens: '600,000',
  },
  'plan-premium': {
    yearlyPrice: '₹1,24,990',
    tokens: '250,000',
    yearlyTokens: '3,000,000',
  },
  'plan-enterprise': {
    yearlyPrice: '₹3,29,990',
    tokens: '1,000,000',
    yearlyTokens: '12,000,000',
  },
};

function resolvePlanTier(plan: Plan) {
  const defaults = DEFAULT_PLAN_TIERS[plan.id];
  return {
    yearlyPrice: plan.yearlyPrice ?? defaults?.yearlyPrice ?? plan.price,
    tokens: plan.tokens ?? defaults?.tokens ?? '50,000',
    yearlyTokens:
      plan.yearlyTokens ?? defaults?.yearlyTokens ?? plan.tokens ?? '600,000',
  };
}

export function PlansView({
  plans,
  agents,
  onCreatePlan,
  onUpdatePlan,
}: PlansViewProps) {
  const [billingView, setBillingView] = useState<'monthly' | 'yearly'>(
    'monthly',
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [yearlyPrice, setYearlyPrice] = useState('');
  const [billingCycle, setBillingCycle] = useState('per month');
  const [tokens, setTokens] = useState('');
  const [yearlyTokens, setYearlyTokens] = useState('');
  const [description, setDescription] = useState('');
  const [details, setDetails] = useState<string[]>(['', '']);
  const [selectedAgentIds, setSelectedAgentIds] = useState<string[]>([]);
  const [agentQuery, setAgentQuery] = useState('');
  const [error, setError] = useState('');

  const agentById = new Map(agents.map((agent) => [agent.id, agent]));

  const openCreateDrawer = () => {
    setEditingPlanId(null);
    setName('');
    setPrice('');
    setYearlyPrice('');
    setBillingCycle('per month');
    setTokens('');
    setYearlyTokens('');
    setDescription('');
    setDetails(['', '']);
    setSelectedAgentIds([]);
    setAgentQuery('');
    setError('');
    setDrawerOpen(true);
  };

  const openEditDrawer = (plan: Plan) => {
    const resolved = resolvePlanTier(plan);
    setEditingPlanId(plan.id);
    setName(plan.name);
    setPrice(plan.price);
    setYearlyPrice(resolved.yearlyPrice);
    setBillingCycle(plan.billingCycle);
    setTokens(resolved.tokens);
    setYearlyTokens(resolved.yearlyTokens);
    setDescription(plan.description);
    setDetails(plan.details.length > 0 ? [...plan.details] : ['']);
    setSelectedAgentIds([...plan.agentIds]);
    setAgentQuery('');
    setError('');
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setError('');
  };

  const addAgent = (agentId: string) => {
    setSelectedAgentIds((prev) =>
      prev.includes(agentId) ? prev : [...prev, agentId],
    );
  };

  const removeAgent = (agentId: string) => {
    setSelectedAgentIds((prev) => prev.filter((id) => id !== agentId));
  };

  const normalizedQuery = agentQuery.trim().toLowerCase();
  const filteredAgents = normalizedQuery
    ? agents.filter(
        (agent) =>
          agent.name.toLowerCase().includes(normalizedQuery) ||
          agent.description.toLowerCase().includes(normalizedQuery),
      )
    : agents;

  const selectedAgents = selectedAgentIds
    .map((id) => agentById.get(id))
    .filter((agent): agent is Agent => Boolean(agent));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedPrice = price.trim();
    const trimmedCycle = billingCycle.trim() || 'per month';
    const trimmedDescription = description.trim();
    const cleanedDetails = details.map((item) => item.trim()).filter(Boolean);

    if (!trimmedName) {
      setError('Please enter a plan name.');
      return;
    }

    if (!trimmedPrice) {
      setError('Please enter pricing for this plan.');
      return;
    }

    if (!trimmedDescription) {
      setError('Please enter plan details or summary.');
      return;
    }

    const payload: Omit<Plan, 'id'> = {
      name: trimmedName,
      price: trimmedPrice,
      yearlyPrice: yearlyPrice.trim() || undefined,
      billingCycle: trimmedCycle,
      tokens: tokens.trim() || undefined,
      yearlyTokens: yearlyTokens.trim() || undefined,
      description: trimmedDescription,
      details: cleanedDetails,
      agentIds: selectedAgentIds,
    };

    if (editingPlanId) {
      onUpdatePlan({ id: editingPlanId, ...payload });
    } else {
      onCreatePlan(payload);
    }

    closeDrawer();
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Plans</h1>
        </div>
        <div className="page-header-actions">
          <div
            className="segmented-tabs"
            role="tablist"
            aria-label="Billing interval"
          >
            <button
              type="button"
              role="tab"
              aria-selected={billingView === 'monthly'}
              className={`segmented-tab ${billingView === 'monthly' ? 'active' : ''}`}
              onClick={() => setBillingView('monthly')}
            >
              Monthly
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={billingView === 'yearly'}
              className={`segmented-tab ${billingView === 'yearly' ? 'active' : ''}`}
              onClick={() => setBillingView('yearly')}
            >
              Yearly
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreateDrawer}
          >
            <Plus size={15} strokeWidth={2} />
            Create Plan
          </button>
        </div>
      </div>

      <div className="plans-grid">
        {plans.map((plan) => {
          const includedAgents = plan.agentIds
            .map((id) => agentById.get(id))
            .filter((agent): agent is Agent => Boolean(agent));
          const resolved = resolvePlanTier(plan);
          const displayPrice =
            billingView === 'yearly' ? resolved.yearlyPrice : plan.price;
          const displayCycle =
            billingView === 'yearly' ? 'per year' : plan.billingCycle;
          const displayTokens =
            billingView === 'yearly' ? resolved.yearlyTokens : resolved.tokens;

          return (
            <article key={plan.id} className="plan-card">
              <div className="plan-card-header">
                <div>
                  <h2 className="plan-name">{plan.name}</h2>
                  <div className="plan-pricing">
                    <span className="plan-price">{displayPrice}</span>
                    <span className="plan-cycle">{displayCycle}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="plan-edit-btn"
                  onClick={() => openEditDrawer(plan)}
                >
                  <Pencil size={13} strokeWidth={1.75} />
                  Edit
                </button>
              </div>

              <p className="plan-description">{plan.description}</p>

              <div className="plan-tokens-box">
                <span className="plan-tokens-label">Tokens Included</span>
                <span className="plan-tokens-value">
                  {displayTokens} tokens{' '}
                  {billingView === 'yearly' ? '/ year' : '/ month'}
                </span>
              </div>

              <hr className="plan-divider" />

              <div>
                <p className="plan-section-label">Plan Details</p>
                {plan.details.length === 0 ? (
                  <p className="form-hint">No additional details.</p>
                ) : (
                  <ul className="plan-details-list">
                    {plan.details.map((detail, idx) => (
                      <li key={idx} className="plan-detail-item">
                        <span className="plan-detail-dot" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <hr className="plan-divider" />

              <div>
                <p className="plan-section-label">Included Agents</p>
                {includedAgents.length === 0 ? (
                  <p className="form-hint">No agents assigned to this plan.</p>
                ) : (
                  <div className="plan-agents-list">
                    {includedAgents.map((agent) => (
                      <span key={agent.id} className="agent-name-tag">
                        {agent.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <SlideDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        side="right"
        title={editingPlanId ? 'Edit Plan' : 'Create Plan'}
        subtitle={
          editingPlanId
            ? 'Update pricing, plan details, and assigned agents.'
            : 'Configure a new plan and choose included agents.'
        }
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeDrawer}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="plan-form"
              className="btn btn-primary"
            >
              {editingPlanId ? 'Save Plan' : 'Create Plan'}
            </button>
          </>
        }
      >
        <form
          id="plan-form"
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
        >
          <div className="form-field">
            <label className="form-label" htmlFor="plan-name">
              Plan Name
            </label>
            <input
              id="plan-name"
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Basic, Premium, Enterprise"
            />
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label className="form-label" htmlFor="plan-price">
                Monthly Pricing
              </label>
              <input
                id="plan-price"
                type="text"
                className="form-input"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="₹7,999"
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="plan-yearly-price">
                Yearly Pricing
              </label>
              <input
                id="plan-yearly-price"
                type="text"
                className="form-input"
                value={yearlyPrice}
                onChange={(e) => setYearlyPrice(e.target.value)}
                placeholder="₹79,990"
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label className="form-label" htmlFor="plan-tokens">
                Monthly Tokens
              </label>
              <input
                id="plan-tokens"
                type="text"
                className="form-input"
                value={tokens}
                onChange={(e) => setTokens(e.target.value)}
                placeholder="50,000"
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="plan-yearly-tokens">
                Yearly Tokens
              </label>
              <input
                id="plan-yearly-tokens"
                type="text"
                className="form-input"
                value={yearlyTokens}
                onChange={(e) => setYearlyTokens(e.target.value)}
                placeholder="6,00,000"
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="plan-cycle">
              Billing cycle
            </label>
            <input
              id="plan-cycle"
              type="text"
              className="form-input"
              value={billingCycle}
              onChange={(e) => setBillingCycle(e.target.value)}
              placeholder="per month"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="plan-description">
              Summary
            </label>
            <textarea
              id="plan-description"
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe who this plan is built for."
            />
          </div>

          <DynamicStringList
            label="Plan Details"
            items={details}
            onChange={setDetails}
            placeholder="e.g. Up to 10 team members"
            addLabel="Add detail"
          />

          <div className="form-field">
            <label className="form-label" htmlFor="agent-search">
              Included Agents
            </label>

            {selectedAgents.length > 0 && (
              <div className="selected-agents-bar">
                {selectedAgents.map((agent) => (
                  <span key={agent.id} className="selected-agent-chip">
                    <span>{agent.name}</span>
                    <button
                      type="button"
                      className="chip-remove-btn"
                      onClick={() => removeAgent(agent.id)}
                      aria-label={`Remove ${agent.name}`}
                      title={`Remove ${agent.name}`}
                    >
                      <X size={12} strokeWidth={2} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <SearchInput
              id="agent-search"
              value={agentQuery}
              onChange={setAgentQuery}
              placeholder="Search agents by name or description..."
            />

            {agents.length === 0 ? (
              <p className="form-hint">
                No agents available yet. Create agents in the Agents tab first.
              </p>
            ) : filteredAgents.length === 0 ? (
              <p className="form-hint">No matching agents found.</p>
            ) : (
              <div className="agent-picker-list">
                {filteredAgents.map((agent) => {
                  const isAdded = selectedAgentIds.includes(agent.id);
                  return (
                    <div key={agent.id} className="agent-picker-item">
                      <div className="agent-picker-info">
                        <div className="agent-picker-name">{agent.name}</div>
                        <div className="agent-picker-desc">
                          {agent.description}
                        </div>
                      </div>
                      {isAdded ? (
                        <button
                          type="button"
                          className="btn btn-disabled btn-sm"
                          disabled
                        >
                          <Check size={13} strokeWidth={2} />
                          Added
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => addAgent(agent.id)}
                        >
                          <Plus size={13} strokeWidth={2} />
                          Add
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {error && <p className="form-error">{error}</p>}
        </form>
      </SlideDrawer>
    </section>
  );
}
