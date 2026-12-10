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

  const formInputCls =
    'w-full rounded-[8px] border border-border-default bg-surface px-3 h-[32px] py-0 text-[13.5px] text-text-primary outline-none transition-[border-color] duration-150 placeholder:text-[oklch(68%_0.025_258)] focus:border-brand disabled:cursor-default disabled:bg-[var(--bg-sidebar)] disabled:text-text-primary disabled:opacity-100';
  const formTextareaCls =
    'w-full rounded-[8px] border border-border-default bg-surface px-3 py-[9px] text-[13.5px] text-text-primary outline-none transition-[border-color] duration-150 placeholder:text-[oklch(68%_0.025_258)] focus:border-brand disabled:cursor-default disabled:bg-[var(--bg-sidebar)] disabled:text-text-primary disabled:opacity-100';
  const formLabelCls = 'text-[13px] font-medium text-text-primary';

  return (
    <section>
      <div className="mb-4 flex min-h-[32px] flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div>
          <h1 className="m-0 text-[20px] font-semibold leading-[1.25] tracking-[-0.025em] text-text-primary">
            Plans
          </h1>
        </div>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-md:ml-0 max-md:w-full max-md:justify-start">
          <div
            className="inline-flex h-[32px] items-center gap-[2px] rounded-full border border-border-subtle bg-subtle p-[2px]"
            role="tablist"
            aria-label="Billing interval"
          >
            <button
              type="button"
              role="tab"
              aria-selected={billingView === 'monthly'}
              className={`inline-flex h-full cursor-pointer items-center gap-[5px] whitespace-nowrap rounded-full border-0 px-3 text-[12.5px] font-medium hover:text-text-primary ${
                billingView === 'monthly'
                  ? 'bg-surface text-text-primary'
                  : 'bg-transparent text-text-muted'
              }`}
              onClick={() => setBillingView('monthly')}
            >
              Monthly
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={billingView === 'yearly'}
              className={`inline-flex h-full cursor-pointer items-center gap-[5px] whitespace-nowrap rounded-full border-0 px-3 text-[12.5px] font-medium hover:text-text-primary ${
                billingView === 'yearly'
                  ? 'bg-surface text-text-primary'
                  : 'bg-transparent text-text-muted'
              }`}
              onClick={() => setBillingView('yearly')}
            >
              Yearly
            </button>
          </div>

          <button
            type="button"
            className="inline-flex h-[32px] min-h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-navy bg-navy px-3 py-0 text-[13px] font-medium leading-none text-[var(--navy-foreground)]"
            onClick={openCreateDrawer}
          >
            <Plus size={15} strokeWidth={2} />
            Create Plan
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 items-stretch gap-4 max-[1024px]:grid-cols-2 max-md:grid-cols-1">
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
            <article
              key={plan.id}
              className="flex flex-col gap-4 rounded-[16px] border-0 p-[22px] [background:radial-gradient(115%_36%_at_50%_0%,rgba(147,197,253,0.34)_0%,rgba(219,234,254,0.22)_55%,transparent_100%),linear-gradient(180deg,#ebf4ff_0%,#ffffff_36%),#ffffff] shadow-[0_12px_28px_-16px_rgba(15,23,42,0.14),0_2px_6px_-1px_rgba(15,23,42,0.05)] [&:nth-child(3n)]:[background:radial-gradient(115%_36%_at_50%_0%,rgba(163,247,123,0.36)_0%,rgba(217,252,197,0.24)_55%,transparent_100%),linear-gradient(180deg,#eafee0_0%,#ffffff_36%),#ffffff]"
            >
              <div className="flex items-start justify-between gap-[10px]">
                <div>
                  <h2 className="m-0 text-[16px] font-semibold tracking-[-0.015em] text-[#0f172a]">
                    {plan.name}
                  </h2>
                  <div className="mt-2 flex items-baseline gap-[6px]">
                    <span className="text-[26px] font-semibold leading-none tracking-[-0.03em] text-[#0f172a] tabular-nums">
                      {displayPrice}
                    </span>
                    <span className="text-[12.5px] text-[#64748b]">
                      {displayCycle}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="inline-flex min-h-[32px] cursor-pointer items-center justify-center gap-[5px] whitespace-nowrap rounded-full border-0 bg-white/[0.72] px-3 py-[6px] text-[12px] font-semibold leading-none text-[#0a1f47]"
                  onClick={() => openEditDrawer(plan)}
                >
                  <Pencil size={13} strokeWidth={1.75} />
                  Edit
                </button>
              </div>

              <p className="m-0 text-[13px] leading-[1.5] text-[#475569]">
                {plan.description}
              </p>

              <div className="flex items-center justify-between gap-[10px] rounded-[var(--radius-md)] border border-[#0f172a]/[0.08] bg-white/[0.72] px-3 py-[9px]">
                <span className="text-[11.5px] font-medium text-[#64748b]">
                  Tokens Included
                </span>
                <span className="text-[12.5px] font-semibold text-[#0f172a] tabular-nums">
                  {displayTokens} tokens{' '}
                  {billingView === 'yearly' ? '/ year' : '/ month'}
                </span>
              </div>

              <hr className="m-0 h-px border-0 bg-[rgba(15,23,42,0.07)]" />

              <div>
                <p className="mt-0 mr-0 mb-[9px] ml-0 text-[11.5px] font-semibold tracking-[0.02em] text-[#64748b]">
                  Plan Details
                </p>
                {plan.details.length === 0 ? (
                  <p className="text-[12px] text-text-muted">
                    No additional details.
                  </p>
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-2 p-0">
                    {plan.details.map((detail, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-[9px] text-[13px] leading-[1.45] text-[#334155]"
                      >
                        <span className="mt-[7px] h-[5px] w-[5px] shrink-0 rounded-full bg-[#2f6fed]" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <hr className="m-0 h-px border-0 bg-[rgba(15,23,42,0.07)]" />

              <div>
                <p className="mt-0 mr-0 mb-[9px] ml-0 text-[11.5px] font-semibold tracking-[0.02em] text-[#64748b]">
                  Included Agents
                </p>
                {includedAgents.length === 0 ? (
                  <p className="text-[12px] text-text-muted">
                    No agents assigned to this plan.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-[6px]">
                    {includedAgents.map((agent) => (
                      <span
                        key={agent.id}
                        className="inline-flex items-center rounded-full border-0 bg-[rgba(11,102,228,0.08)] px-[11px] py-[5px] text-[12px] font-medium text-[#0b66e4]"
                      >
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
              className="inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-border-default bg-surface px-[14px] py-0 text-[13px] font-medium leading-none text-text-primary"
              onClick={closeDrawer}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="plan-form"
              className="inline-flex h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[var(--radius-md)] border border-navy bg-navy px-[14px] py-0 text-[13px] font-medium leading-none text-[var(--navy-foreground)]"
            >
              {editingPlanId ? 'Save Plan' : 'Create Plan'}
            </button>
          </>
        }
      >
        <form
          id="plan-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-[18px]"
        >
          <div className="flex flex-col gap-[6px]">
            <label className={formLabelCls} htmlFor="plan-name">
              Plan Name
            </label>
            <input
              id="plan-name"
              type="text"
              className={formInputCls}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Basic, Premium, Enterprise"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
            <div className="flex flex-col gap-[6px]">
              <label className={formLabelCls} htmlFor="plan-price">
                Monthly Pricing
              </label>
              <input
                id="plan-price"
                type="text"
                className={formInputCls}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="₹7,999"
              />
            </div>

            <div className="flex flex-col gap-[6px]">
              <label className={formLabelCls} htmlFor="plan-yearly-price">
                Yearly Pricing
              </label>
              <input
                id="plan-yearly-price"
                type="text"
                className={formInputCls}
                value={yearlyPrice}
                onChange={(e) => setYearlyPrice(e.target.value)}
                placeholder="₹79,990"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
            <div className="flex flex-col gap-[6px]">
              <label className={formLabelCls} htmlFor="plan-tokens">
                Monthly Tokens
              </label>
              <input
                id="plan-tokens"
                type="text"
                className={formInputCls}
                value={tokens}
                onChange={(e) => setTokens(e.target.value)}
                placeholder="50,000"
              />
            </div>

            <div className="flex flex-col gap-[6px]">
              <label className={formLabelCls} htmlFor="plan-yearly-tokens">
                Yearly Tokens
              </label>
              <input
                id="plan-yearly-tokens"
                type="text"
                className={formInputCls}
                value={yearlyTokens}
                onChange={(e) => setYearlyTokens(e.target.value)}
                placeholder="6,00,000"
              />
            </div>
          </div>

          <div className="flex flex-col gap-[6px]">
            <label className={formLabelCls} htmlFor="plan-cycle">
              Billing cycle
            </label>
            <input
              id="plan-cycle"
              type="text"
              className={formInputCls}
              value={billingCycle}
              onChange={(e) => setBillingCycle(e.target.value)}
              placeholder="per month"
            />
          </div>

          <div className="flex flex-col gap-[6px]">
            <label className={formLabelCls} htmlFor="plan-description">
              Summary
            </label>
            <textarea
              id="plan-description"
              className={`${formTextareaCls} min-h-[84px] resize-y leading-normal`}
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

          <div className="flex flex-col gap-[6px]">
            <label className={formLabelCls} htmlFor="agent-search">
              Included Agents
            </label>

            {selectedAgents.length > 0 && (
              <div className="mt-[2px] flex flex-wrap gap-[6px]">
                {selectedAgents.map((agent) => (
                  <span
                    key={agent.id}
                    className="inline-flex items-center gap-[6px] rounded-[8px] border border-border-default bg-subtle py-1 pr-2 pl-[10px] text-[12.5px] font-medium text-text-primary"
                  >
                    <span>{agent.name}</span>
                    <button
                      type="button"
                      className="inline-flex h-[18px] w-[18px] cursor-pointer items-center justify-center rounded-[4px] border-0 bg-transparent p-0 text-text-muted hover:bg-border-default hover:text-text-primary"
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
              <p className="text-[12px] text-text-muted">
                No agents available yet. Create agents in the Agents tab first.
              </p>
            ) : filteredAgents.length === 0 ? (
              <p className="text-[12px] text-text-muted">
                No matching agents found.
              </p>
            ) : (
              <div className="mt-1 flex max-h-[240px] flex-col gap-2 overflow-y-auto">
                {filteredAgents.map((agent) => {
                  const isAdded = selectedAgentIds.includes(agent.id);
                  return (
                    <div
                      key={agent.id}
                      className="flex items-center justify-between gap-3 rounded-[8px] border border-border-default bg-surface px-3 py-[10px]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[13.5px] font-medium text-text-primary">
                          {agent.name}
                        </div>
                        <div className="mt-[2px] line-clamp-2 text-[12px] leading-[1.4] text-text-muted">
                          {agent.description}
                        </div>
                      </div>
                      {isAdded ? (
                        <button
                          type="button"
                          className="inline-flex min-h-[32px] cursor-not-allowed items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-border-default bg-subtle px-3 py-[6px] text-[12px] font-medium leading-none text-[#8c8c94]"
                          disabled
                        >
                          <Check size={13} strokeWidth={2} />
                          Added
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="inline-flex min-h-[32px] cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] border border-border-default bg-surface px-3 py-[6px] text-[12px] font-medium leading-none text-text-primary"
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

          {error && (
            <p className="m-0 text-[12.5px] text-[#b91c1c]">{error}</p>
          )}
        </form>
      </SlideDrawer>
    </section>
  );
}
