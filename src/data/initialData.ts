import type {
  Agent,
  CoachRequestMessage,
  GrowthCoach,
  Organization,
  OrganizationRequest,
  Plan,
} from '../types';

export const ATLAS_V2_URL = 'https://frost-ai.vizru-aix.workers.dev/atlas-v2';

export const INITIAL_ORGANIZATION_REQUESTS: OrganizationRequest[] = [
  {
    id: 'req-1',
    userName: 'Arjun Mehta',
    email: 'arjun.mehta@voltgrid.in',
    role: 'Head of Strategy',
    organization: 'VoltGrid Mobility',
    employeesCount: '240',
    country: 'India',
    requestedAt: 'Dec 02, 2026',
    status: 'pending',
  },
  {
    id: 'req-2',
    userName: 'Nadia Chowdhury',
    email: 'nadia@dhakacargo.com',
    role: 'Operations Director',
    organization: 'Dhaka Cargo Link',
    employeesCount: '85',
    country: 'Bangladesh',
    requestedAt: 'Dec 01, 2026',
    status: 'pending',
  },
  {
    id: 'req-3',
    userName: 'Kiran Deshmukh',
    email: 'kiran@finbridge.co',
    role: 'Chief of Staff',
    organization: 'FinBridge Systems',
    employeesCount: '520',
    country: 'India',
    requestedAt: 'Nov 30, 2026',
    status: 'pending',
  },
  {
    id: 'req-4',
    userName: 'Sora Takahashi',
    email: 's.takahashi@kurobiotech.jp',
    role: 'VP of Partnerships',
    organization: 'Kuro BioTech',
    employeesCount: '140',
    country: 'Japan',
    requestedAt: 'Nov 28, 2026',
    status: 'approved',
  },
  {
    id: 'req-5',
    userName: 'Daniel Okafor',
    email: 'daniel@novapack.ng',
    role: 'Founder',
    organization: 'NovaPack Distribution',
    employeesCount: '32',
    country: 'Nigeria',
    requestedAt: 'Nov 26, 2026',
    status: 'rejected',
  },
];

export const INITIAL_GROWTH_COACHES: GrowthCoach[] = [
  {
    id: 'coach-1',
    name: 'Priya Raman',
    email: 'priya@frostatlas.io',
    title: 'Partner, South Asia growth',
    yearsOfExperience: 14,
    affiliation: 'Partner, South Asia growth',
    about:
      'Has led market entry programmes across India, Bangladesh and Sri Lanka.',
    goodFitWhen: [
      'Based in South Asia',
      'Electric two- and three-wheeler markets',
      'Launch and distribution planning',
    ],
    expertise: [
      'South Asia market entry',
      'Two- and three-wheelers',
      'Distribution',
    ],
    passwordSetupStatus: 'completed',
  },
  {
    id: 'coach-2',
    name: 'Marcus Lindqvist',
    email: 'marcus@frostatlas.io',
    title: 'Principal, European B2B expansion',
    yearsOfExperience: 11,
    affiliation: 'Principal, European B2B expansion',
    about:
      'Advises Series A and Series B software teams on enterprise sales motion and regional hiring.',
    goodFitWhen: [
      'Expanding from domestic market into DACH or Nordics',
      'Building outbound enterprise pipeline',
      'Pricing and packaging redesign',
    ],
    expertise: ['B2B GTM', 'Enterprise sales', 'European expansion'],
    passwordSetupStatus: 'completed',
  },
  {
    id: 'coach-3',
    name: 'Ananya Sen',
    email: 'ananya@frostatlas.io',
    title: 'Lead Advisor, Commercial partnerships',
    yearsOfExperience: 9,
    affiliation: 'Lead Advisor, Commercial partnerships',
    about:
      'Works with supply chain and industrial platforms to structure channel networks and dealer operations.',
    goodFitWhen: [
      'Scaling multi-city dealer partnerships',
      'Industrial or logistics marketplace launch',
      'Partner incentive design',
    ],
    expertise: ['Channel strategy', 'Dealer operations', 'Commercial rollout'],
    passwordSetupStatus: 'completed',
  },
];

export const INITIAL_AGENTS: Agent[] = [
  {
    id: 'agent-1',
    name: 'Market Entry Analyst',
    category: 'Market Strategy',
    visibility: 'team',
    status: 'published',
    avatarVariant: 0,
    description:
      'Researches regional demand, competitor presence, and regulatory requirements for new territory launches.',
    instructions: {
      role: 'Senior Market Entry Strategy Analyst focused on regional expansion.',
      goal: 'Deliver structured market sizing, regulatory readiness checklists, and partner entry options.',
      responsibilities: [
        'Assess regional demand and competitor density',
        'Flag licensing, tariff, and regulatory blockers early',
        'Recommend phased entry city priorities',
      ],
      rules: [
        'Cite source context packs or external filings when available',
        'Highlight key assumptions and confidence levels',
      ],
    },
    knowledgeSources: [
      {
        id: 'ks-1',
        type: 'files',
        name: 'South Asia Market Entry Playbook.pdf',
        detail: 'System playbook & evaluation framework',
        sizeLabel: '18.4 KB',
      },
      {
        id: 'ks-2',
        type: 'website',
        name: 'South Asia Trade & Tariff Portal',
        detail: 'https://trade-insights.example.org',
      },
    ],
    tools: [
      {
        id: 'google-search',
        name: 'Google Search',
        description: 'Search live regional market filings, news, and competitor benchmarks.',
        enabled: true,
        scope: 'Global web & regulatory portals',
        rateLimit: '30 req/min',
      },
      {
        id: 'slack',
        name: 'Slack',
        description: 'Post weekly market launch briefs to designated expansion channels.',
        enabled: true,
        scope: '#expansion-updates',
        rateLimit: '15 msg/hr',
      },
    ],
    memory: {
      rememberConversations: true,
      rememberUserPreferences: true,
      sessionOnly: false,
      retentionDays: '30',
    },
    modelConfig: {
      model: 'GPT-6',
      temperature: 0.4,
      reasoning: 'medium',
      streaming: true,
    },
    permissions: {
      allowedRoles: ['Workspace Admins', 'Growth Coaches', 'Organization Leads'],
      dataAccessScope: 'web-and-workspace',
      requireHumanApproval: false,
      auditLogging: true,
    },
  },
  {
    id: 'agent-2',
    name: 'Distribution Planner',
    category: 'Distribution & Operations',
    visibility: 'team',
    status: 'published',
    avatarVariant: 1,
    description:
      'Maps dealer territories, logistics hubs, and phased rollout schedules across target cities.',
    instructions: {
      role: 'Regional Distribution & Channel Operations Strategist.',
      goal: 'Optimize dealer coverage, hub placement, and staged launch timelines.',
      responsibilities: [
        'Map tier-1 and tier-2 city distributor zones',
        'Estimate logistics lead times and safety stock coverage',
      ],
      rules: [
        'Always quantify territory overlap risks',
        'Confirm SLA requirements before finalizing partner shortlists',
      ],
    },
    knowledgeSources: [
      {
        id: 'ks-2-1',
        type: 'files',
        name: 'Territory Rollout Playbook.pdf',
        detail: 'Territory rollout playbook',
        sizeLabel: '14.2 KB',
      },
    ],
    tools: [
      {
        id: 'weather-api',
        name: 'Weather API',
        description: 'Factor seasonal weather disruptions into freight & rollout timelines.',
        enabled: true,
        scope: 'Regional route forecasts',
        rateLimit: '60 req/min',
      },
    ],
    memory: {
      rememberConversations: true,
      rememberUserPreferences: false,
      sessionOnly: false,
      retentionDays: '30',
    },
    modelConfig: {
      model: 'GPT-6',
      temperature: 0.3,
      reasoning: 'medium',
      streaming: true,
    },
    permissions: {
      allowedRoles: ['Workspace Admins', 'Growth Coaches'],
      dataAccessScope: 'approved-knowledge',
      requireHumanApproval: false,
      auditLogging: true,
    },
  },
  {
    id: 'agent-3',
    name: 'Financial Modeler',
    category: 'Financial Modeling',
    visibility: 'private',
    status: 'published',
    avatarVariant: 2,
    description:
      'Builds unit economics scenarios, cash runway forecasts, and pricing sensitivity tables.',
    knowledgeSources: [
      {
        id: 'ks-3-1',
        type: 'database',
        name: 'Unit Economics Ledger',
        detail: 'postgres://analytics-ro.internal:5432/finance',
      },
      {
        id: 'ks-3-2',
        type: 'files',
        name: 'Series B Pricing Sensitivity.csv',
        detail: 'Workspace spreadsheet',
        sizeLabel: '42.0 KB',
      },
    ],
    tools: [
      {
        id: 'github',
        name: 'GitHub',
        description: 'Inspect pricing calculator releases and data schemas.',
        enabled: true,
        scope: 'Read-only finance scripts',
        rateLimit: '40 req/min',
      },
    ],
    memory: {
      rememberConversations: true,
      rememberUserPreferences: true,
      sessionOnly: false,
      retentionDays: '90',
    },
    modelConfig: {
      model: 'Claude Sonnet 4.6',
      temperature: 0.2,
      reasoning: 'high',
      streaming: true,
    },
  },
  {
    id: 'agent-4',
    name: 'Customer Discovery Assistant',
    category: 'Customer Research',
    visibility: 'team',
    status: 'published',
    avatarVariant: 3,
    description:
      'Synthesizes interview transcripts into recurring buyer objections and positioning recommendations.',
    knowledgeSources: [
      {
        id: 'ks-4-1',
        type: 'notion',
        name: 'Buyer Interview Transcripts',
        detail: 'Customer Ops Wiki / Interviews',
      },
    ],
    tools: [
      {
        id: 'google-search',
        name: 'Google Search',
        description: 'Cross-check competitor positioning and reviews.',
        enabled: true,
        scope: 'Public buyer forums',
        rateLimit: '30 req/min',
      },
    ],
    memory: {
      rememberConversations: true,
      rememberUserPreferences: true,
      sessionOnly: false,
      retentionDays: '30',
    },
    modelConfig: {
      model: 'Gemini 2.5 Pro',
      temperature: 0.5,
      reasoning: 'medium',
      streaming: true,
    },
  },
  {
    id: 'agent-5',
    name: 'Executive Brief Writer',
    category: 'Executive Communications',
    visibility: 'public',
    status: 'published',
    avatarVariant: 4,
    description:
      'Compiles weekly board updates, expansion memos, and partner readiness checklists.',
    knowledgeSources: [
      {
        id: 'ks-5-1',
        type: 'google-drive',
        name: 'Board Memo Templates',
        detail: 'Executive Decks / Q4 Briefings',
      },
    ],
    tools: [
      {
        id: 'email',
        name: 'Email',
        description: 'Draft executive digest memos for leadership sign-off.',
        enabled: true,
        scope: 'Executive distribution list',
        rateLimit: '20 emails/hr',
      },
      {
        id: 'slack',
        name: 'Slack',
        description: 'Share brief links to #leadership-updates.',
        enabled: true,
        scope: '#leadership-updates',
        rateLimit: '15 msg/hr',
      },
    ],
    memory: {
      rememberConversations: false,
      rememberUserPreferences: true,
      sessionOnly: true,
      retentionDays: '7',
    },
    modelConfig: {
      model: 'GPT-5.4',
      temperature: 0.3,
      reasoning: 'low',
      streaming: true,
    },
  },
];

export const INITIAL_PLANS: Plan[] = [
  {
    id: 'plan-basic',
    name: 'Basic',
    price: '₹3,999',
    yearlyPrice: '₹39,990',
    billingCycle: 'per month',
    tokens: '50,000',
    yearlyTokens: '600,000',
    description:
      'For early-stage teams validating a single market with essential planning support.',
    details: [
      'Up to 5 team members',
      '1 active workspace',
      'Standard email support',
    ],
    agentIds: ['agent-1', 'agent-4'],
  },
  {
    id: 'plan-premium',
    name: 'Premium',
    price: '₹12,499',
    yearlyPrice: '₹1,24,990',
    billingCycle: 'per month',
    tokens: '250,000',
    yearlyTokens: '3,000,000',
    description:
      'For growing companies coordinating launches, distribution, and financial planning.',
    details: [
      'Up to 25 team members',
      '5 active workspaces',
      'Priority coach scheduling',
    ],
    agentIds: ['agent-1', 'agent-2', 'agent-3', 'agent-4'],
  },
  {
    id: 'plan-enterprise',
    name: 'Enterprise',
    price: '₹32,999',
    yearlyPrice: '₹3,29,990',
    billingCycle: 'per month',
    tokens: '1,000,000',
    yearlyTokens: '12,000,000',
    description:
      'For multi-region organizations requiring full agent access and dedicated oversight.',
    details: [
      'Unlimited team members',
      'Unlimited workspaces',
      'Dedicated account support',
    ],
    agentIds: ['agent-1', 'agent-2', 'agent-3', 'agent-4', 'agent-5'],
  },
];

export const INITIAL_COACH_MESSAGES: CoachRequestMessage[] = [
  {
    id: 'msg-1',
    senderName: 'Elsita John',
    senderRole: 'VP Market Expansion',
    senderEmail: 'elsita.john@voltgrid.in',
    organization: 'VoltGrid Mobility',
    hub: 'Automotive & Mobility Hub',
    projectTitle: 'EV Market Expansion 2027',
    contextPack: 'Competitor Analysis • EV Charging Market Outlook: Germany',
    message:
      'We are shortlisting EV charging partners in Germany and France for 2027. Shared our project context and Competitor Benchmark findings. Could we review the market entry plan?',
    sentAt: 'Today, 11:42 AM',
    redirectUrl: ATLAS_V2_URL,
    projectSummary:
      'Evaluate regional EV charging network partners across Germany and France, compare operator rollout economics, and prepare a phased 2027 entry shortlist.',
    agentsInvolved: ['Market Entry Analyst', 'Channel & Partner Strategist'],
    conversation: [
      {
        id: 'conv-1-1',
        senderType: 'user',
        senderName: 'Elsita John',
        roleLabel: 'VP Market Expansion',
        timestamp: 'Today, 11:18 AM',
        content:
          "Hi! We're shortlisting EV charging partners in Germany and France for our 2027 rollout, and I'm unsure whether to approach the largest nationwide networks first or start with regional operators.",
      },
      {
        id: 'conv-1-2',
        senderType: 'coach',
        senderName: 'Growth Coach',
        roleLabel: 'Growth Coach',
        timestamp: 'Today, 11:24 AM',
        content:
          'Start with 2–3 strong regional operators rather than the biggest nationwide networks. In North Rhine-Westphalia and Île-de-France, regional players are much more open to co-branding and flexible SLA terms—whereas tier-1 networks typically require heavy minimum volume guarantees in year one.',
      },
      {
        id: 'conv-1-3',
        senderType: 'user',
        senderName: 'Elsita John',
        roleLabel: 'VP Market Expansion',
        timestamp: 'Today, 11:30 AM',
        content:
          'That makes sense—our finance team is also worried about locking up capex too early. If we partner regionally, how do we make sure drivers can still charge on longer inter-city routes?',
      },
      {
        id: 'conv-1-4',
        senderType: 'coach',
        senderName: 'Growth Coach',
        roleLabel: 'Growth Coach',
        timestamp: 'Today, 11:35 AM',
        content:
          'Make OCPI open roaming support a mandatory filter on your shortlist. Your regional partners can anchor depot and metro hubs on a revenue-share model, while OCPI roaming gives your drivers seamless highway coverage without extra upfront capex.',
      },
      {
        id: 'conv-1-5',
        senderType: 'user',
        senderName: 'Elsita John',
        roleLabel: 'VP Market Expansion',
        timestamp: 'Today, 11:39 AM',
        content:
          'Got it. One more doubt—between Germany and France, which market is more realistic for a Q1 2027 launch without getting stuck in grid connection delays?',
      },
      {
        id: 'conv-1-6',
        senderType: 'coach',
        senderName: 'Growth Coach',
        roleLabel: 'Growth Coach',
        timestamp: 'Today, 11:42 AM',
        content:
          'Launch Germany first via depot-adjacent partners that already have permitted grid capacity, and sequence France for Q3 2027 while municipal curb-side approvals clear. Drop your top 5 operator names here whenever you’re ready and we can score them together.',
      },
    ],
  },
  {
    id: 'msg-2',
    senderName: 'Arjun Mehta',
    senderRole: 'Head of Strategy',
    senderEmail: 'arjun.mehta@voltgrid.in',
    organization: 'VoltGrid Mobility',
    hub: 'Automotive & Mobility Hub',
    projectTitle: 'South Asia EV Market Outlook 2030',
    contextPack: 'EV Policy and Incentives Tracker: South Asia',
    message:
      'Planning electric two- and three-wheeler launch and dealer distribution across India, Bangladesh, and Sri Lanka. Looking for guidance on phased rollout and state incentive comparison.',
    sentAt: 'Today, 10:15 AM',
    redirectUrl: ATLAS_V2_URL,
    projectSummary:
      'Compare EV subsidy structures and dealer readiness across South Asian markets to sequence two- and three-wheeler launches through 2030.',
    agentsInvolved: ['Market Entry Analyst', 'Financial Modeler'],
    conversation: [
      {
        id: 'conv-2-1',
        senderType: 'user',
        senderName: 'Arjun Mehta',
        roleLabel: 'Head of Strategy',
        timestamp: 'Today, 9:58 AM',
        content:
          'Summarize state-level EV two-wheeler subsidies in India versus import duty exemptions in Bangladesh and Sri Lanka.',
      },
      {
        id: 'conv-2-2',
        senderType: 'agent',
        senderName: 'Market Entry Analyst',
        roleLabel: 'Market Research Agent',
        timestamp: 'Today, 9:59 AM',
        content:
          'Maharashtra, Tamil Nadu, and Gujarat offer the strongest demand incentives paired with local assembly rebates, while Bangladesh currently favors CKD assembly over CBU imports.',
      },
      {
        id: 'conv-2-3',
        senderType: 'agent',
        senderName: 'Financial Modeler',
        roleLabel: 'Unit Economics Agent',
        timestamp: 'Today, 10:06 AM',
        content:
          'Modeled dealer payback periods across Tier-1 and Tier-2 Indian cities; breakeven improves by 4 months when battery swapping partners are co-located.',
      },
    ],
  },
  {
    id: 'msg-3',
    senderName: 'Elsita John',
    senderRole: 'VP Market Expansion',
    senderEmail: 'elsita.john@voltgrid.in',
    organization: 'VoltGrid Mobility',
    hub: 'Energy & Decarbonisation',
    projectTitle: 'Hydrogen Fleet Decarbonisation',
    contextPack: 'Business Valuation • Hydrogen Truck Total Cost of Ownership',
    message:
      'Reviewing the 2030 cost gap between fuel cell and diesel heavy-duty freight trucks. Need help structuring clean-tech financing and partnership incentives.',
    sentAt: 'Yesterday, 4:30 PM',
    redirectUrl: ATLAS_V2_URL,
    projectSummary:
      'Benchmark total cost of ownership for heavy-duty fuel cell trucks against diesel fleets and identify co-financing structures for pilot corridors.',
    agentsInvolved: ['Financial Modeler', 'Executive Brief Writer'],
    conversation: [
      {
        id: 'conv-3-1',
        senderType: 'user',
        senderName: 'Elsita John',
        roleLabel: 'VP Market Expansion',
        timestamp: 'Yesterday, 4:10 PM',
        content:
          'At what green hydrogen price per kg does a 40-ton fuel cell truck reach parity with diesel on 600 km daily routes?',
      },
      {
        id: 'conv-3-2',
        senderType: 'agent',
        senderName: 'Financial Modeler',
        roleLabel: 'Unit Economics Agent',
        timestamp: 'Yesterday, 4:11 PM',
        content:
          'Based on the Hydrogen TCO pack, parity is reached near $4.20/kg H2 when factoring in carbon toll exemptions and 35% capex grant coverage.',
      },
      {
        id: 'conv-3-3',
        senderType: 'agent',
        senderName: 'Executive Brief Writer',
        roleLabel: 'Briefing Agent',
        timestamp: 'Yesterday, 4:22 PM',
        content:
          'Compiled a two-page financing comparison covering green corridor leasing, offtake guarantees, and OEM maintenance bundles.',
      },
    ],
  },
  {
    id: 'msg-4',
    senderName: 'Nadia Chowdhury',
    senderRole: 'Operations Director',
    senderEmail: 'nadia@dhakacargo.com',
    organization: 'Dhaka Cargo Link',
    hub: 'Automotive & Mobility Hub',
    projectTitle: 'Solid-State Battery R&D',
    contextPack: 'Corporate 360 • Solid-State Battery Partner Map',
    message:
      'Evaluating pilot line timelines for the top five cell makers and comparing manufacturing localisation incentives. Would like a session on plant set-up readiness.',
    sentAt: 'Yesterday, 1:20 PM',
    redirectUrl: ATLAS_V2_URL,
    projectSummary:
      'Track commercial readiness of leading solid-state battery suppliers and assess regional localisation incentives for assembly partnerships.',
    agentsInvolved: ['Market Entry Analyst', 'Channel & Partner Strategist'],
    conversation: [
      {
        id: 'conv-4-1',
        senderType: 'user',
        senderName: 'Nadia Chowdhury',
        roleLabel: 'Operations Director',
        timestamp: 'Yesterday, 1:05 PM',
        content:
          'Which solid-state cell suppliers have confirmed pilot production capacity for commercial fleet packs before 2028?',
      },
      {
        id: 'conv-4-2',
        senderType: 'agent',
        senderName: 'Market Entry Analyst',
        roleLabel: 'Market Research Agent',
        timestamp: 'Yesterday, 1:06 PM',
        content:
          'Three tier-one suppliers have scheduled 1–2 GWh pilot lines between late 2026 and 2027, primarily targeting premium passenger and light commercial packs first.',
      },
      {
        id: 'conv-4-3',
        senderType: 'agent',
        senderName: 'Channel & Partner Strategist',
        roleLabel: 'Partnership Strategy Agent',
        timestamp: 'Yesterday, 1:14 PM',
        content:
          'Outlined joint pack-assembly criteria including minimum annual volume commitments and regional warranty servicing obligations.',
      },
    ],
  },
  {
    id: 'msg-5',
    senderName: 'Kiran Deshmukh',
    senderRole: 'Chief of Staff',
    senderEmail: 'kiran@finbridge.co',
    organization: 'FinBridge Systems',
    hub: 'Automotive & Mobility Hub',
    projectTitle: 'Autonomous Delivery Platforms',
    contextPack: 'Compliance Monitor • SWOT Analysis',
    message:
      'Checking L4 last-mile autonomous logistics regulatory milestones across target corridors before finalising our commercial roadmap.',
    sentAt: 'Nov 30, 2026',
    redirectUrl: ATLAS_V2_URL,
    projectSummary:
      'Review municipal permitting requirements, liability frameworks, and pilot zone approvals for L4 last-mile autonomous delivery deployments.',
    agentsInvolved: ['Market Entry Analyst', 'Executive Brief Writer'],
    conversation: [
      {
        id: 'conv-5-1',
        senderType: 'user',
        senderName: 'Kiran Deshmukh',
        roleLabel: 'Chief of Staff',
        timestamp: 'Nov 30, 2026',
        content:
          'List the municipal permit conditions required for supervised L4 sidewalk and low-speed road delivery trials.',
      },
      {
        id: 'conv-5-2',
        senderType: 'agent',
        senderName: 'Market Entry Analyst',
        roleLabel: 'Market Research Agent',
        timestamp: 'Nov 30, 2026',
        content:
          'Identified speed-cap limits (20 km/h), remote teleoperation failover standards, and mandatory third-party liability insurance thresholds across benchmark cities.',
      },
      {
        id: 'conv-5-3',
        senderType: 'agent',
        senderName: 'Executive Brief Writer',
        roleLabel: 'Briefing Agent',
        timestamp: 'Nov 30, 2026',
        content:
          'Prepared a roadmap checklist mapping regulatory approval lead times against Q2–Q4 commercial partner milestones.',
      },
    ],
  },
  {
    id: 'msg-6',
    senderName: 'Sora Takahashi',
    senderRole: 'VP of Partnerships',
    senderEmail: 's.takahashi@kurobiotech.jp',
    organization: 'Kuro BioTech',
    hub: 'Energy & Decarbonisation',
    projectTitle: 'Supply Chain Risk Assessment',
    contextPack: 'Risk Intelligence • Tier-1 Component Visibility',
    message:
      'Mapped lithium supplier exposure by country and critical mineral sourcing risks. Requesting a review of supplier resilience options for next quarter.',
    sentAt: 'Nov 28, 2026',
    redirectUrl: ATLAS_V2_URL,
    projectSummary:
      'Assess tier-1 critical mineral concentration risks and evaluate dual-sourcing alternatives for next-quarter procurement.',
    agentsInvolved: ['Channel & Partner Strategist', 'Financial Modeler'],
    conversation: [
      {
        id: 'conv-6-1',
        senderType: 'user',
        senderName: 'Sora Takahashi',
        roleLabel: 'VP of Partnerships',
        timestamp: 'Nov 28, 2026',
        content:
          'Highlight single-country refining bottlenecks in our current lithium and precursor supply chain.',
      },
      {
        id: 'conv-6-2',
        senderType: 'agent',
        senderName: 'Channel & Partner Strategist',
        roleLabel: 'Partnership Strategy Agent',
        timestamp: 'Nov 28, 2026',
        content:
          '72% of refining capacity in the current baseline sits within one jurisdiction; qualifying two Australian/ASEAN converters reduces concentration risk below 40%.',
      },
      {
        id: 'conv-6-3',
        senderType: 'agent',
        senderName: 'Financial Modeler',
        roleLabel: 'Unit Economics Agent',
        timestamp: 'Nov 28, 2026',
        content:
          'Dual-sourcing adds an estimated 2.4% landed unit cost in Q1, offset by tariff eligibility on diversified origin batches.',
      },
    ],
  },
];

export const INITIAL_ORGANIZATIONS: Organization[] = [
  {
    id: 'org-voltgrid',
    name: 'VoltGrid Mobility',
    industry: 'Electric Vehicles & Clean Tech',
    planName: 'Premium',
    employeesCount: '240',
    country: 'India',
    createdAt: 'Oct 14, 2026',
    availableCredits: '7,631+',
    creditsUsed: '845',
    users: [
      {
        id: 'user-arjun',
        name: 'Arjun Mehta',
        role: 'Head of Strategy',
        email: 'arjun.mehta@voltgrid.in',
        status: 'Active',
        accountCreated: 'Oct 14, 2026',
        usedTokens: '480',
        lastActive: 'Today, 11:40 AM',
        location: 'Bengaluru, India',
        purchasedPacks: [
          {
            id: 'pack-sa-ev-full',
            title: 'South Asia EV Market Outlook 2030: full report',
            description:
              'Sets out demand by country and vehicle segment, so you can choose where to start.',
            pages: 91,
          },
          {
            id: 'pack-market-data',
            title: 'Market data and forecasts',
            description:
              "Market sizes, forecasts and growth rates behind the report's charts, as tables.",
            pages: 20,
          },
          {
            id: 'pack-company-profiles',
            title: 'Company profiles',
            description:
              'Short profiles of the companies the report covers: size, focus and recent moves.',
            pages: 38,
          },
          {
            id: 'pack-analyst-notes',
            title: 'Analyst briefing notes',
            description:
              "The lead analyst's notes on the main findings and what they mean for you.",
            pages: 10,
          },
          {
            id: 'pack-exec-summary',
            title: 'Executive summary',
            description:
              'The key charts and takeaways on a few pages, ready to share.',
            pages: 7,
          },
        ],
        libraryItems: [
          {
            id: 'lib-1',
            title: 'EV Charging Market Outlook: Germany',
            category: 'Market Insights',
            pages: 24,
            generatedAt: '26 Nov 2026',
          },
          {
            id: 'lib-2',
            title: 'Competitor Benchmark: European Charging Networks',
            category: 'Competitor Analysis',
            pages: 18,
            generatedAt: '22 Nov 2026',
          },
          {
            id: 'lib-3',
            title: 'Hydrogen Truck Total Cost of Ownership',
            category: 'Business Valuation',
            pages: 12,
            generatedAt: '18 Nov 2026',
          },
          {
            id: 'lib-4',
            title: 'Solid-State Battery Partner Map',
            category: 'Corporate 360',
            pages: 16,
            generatedAt: '11 Nov 2026',
          },
          {
            id: 'lib-5',
            title: 'Critical Minerals Supply Risk Review',
            category: 'Risk Intelligence',
            pages: 20,
            generatedAt: '4 Nov 2026',
          },
        ],
        savedItems: [
          {
            id: 'saved-1',
            title: 'EV Market Expansion 2027',
            description: 'Charging partners shortlist for Germany and France',
            savedAt: '26 Nov 2026',
          },
          {
            id: 'saved-2',
            title: 'Hydrogen Fleet Decarbonisation',
            description: 'Cost gap between fuel cell and diesel trucks by 2030',
            savedAt: '24 Nov 2026',
          },
          {
            id: 'saved-3',
            title: 'Solid-State Battery R&D',
            description: 'Pilot line timelines for the top five cell makers',
            savedAt: '19 Nov 2026',
          },
          {
            id: 'saved-4',
            title: 'Supply Chain Risk Assessment',
            description: 'Lithium supplier exposure by country',
            savedAt: '12 Nov 2026',
          },
        ],
      },
      {
        id: 'user-elsita',
        name: 'Elsita John',
        role: 'VP Market Expansion',
        email: 'elsita.john@voltgrid.in',
        status: 'Active',
        accountCreated: 'Oct 18, 2026',
        usedTokens: '365',
        lastActive: 'Today, 11:42 AM',
        location: 'Bengaluru, India',
        purchasedPacks: [
          {
            id: 'pack-ev-germany-full',
            title: 'EV Charging Market Outlook: Germany: full report',
            description:
              'Maps public and depot charging demand, operator share and rollout economics by region.',
            pages: 74,
          },
          {
            id: 'pack-ev-germany-data',
            title: 'Market data and forecasts',
            description:
              'Charger installations, utilisation benchmarks and capex tables through 2030.',
            pages: 18,
          },
          {
            id: 'pack-ev-germany-profiles',
            title: 'Company profiles',
            description:
              'Leading charging network operators across Germany and France with partner priorities.',
            pages: 26,
          },
        ],
        libraryItems: [
          {
            id: 'lib-elsita-1',
            title: 'EV Charging Market Outlook: Germany',
            category: 'Market Insights',
            pages: 24,
            generatedAt: '26 Nov 2026',
          },
          {
            id: 'lib-elsita-2',
            title: 'Competitor Benchmark: European Charging Networks',
            category: 'Competitor Analysis',
            pages: 18,
            generatedAt: '22 Nov 2026',
          },
        ],
        savedItems: [
          {
            id: 'saved-elsita-1',
            title: 'EV Market Expansion 2027',
            description: 'Charging partners shortlist for Germany and France',
            savedAt: '26 Nov 2026',
          },
        ],
      },
      {
        id: 'user-rohan',
        name: 'Rohan Kulkarni',
        role: 'Distribution Lead',
        email: 'rohan.k@voltgrid.in',
        status: 'Invited',
        accountCreated: 'Nov 29, 2026',
        usedTokens: '0',
        lastActive: 'Pending activation',
        location: 'Pune, India',
        purchasedPacks: [],
        libraryItems: [],
        savedItems: [],
      },
    ],
  },
  {
    id: 'org-kuro',
    name: 'Kuro BioTech',
    industry: 'Healthcare & Life Sciences',
    planName: 'Enterprise',
    employeesCount: '140',
    country: 'Japan',
    createdAt: 'Sep 22, 2026',
    availableCredits: '18,420+',
    creditsUsed: '2,190',
    users: [
      {
        id: 'user-sora',
        name: 'Sora Takahashi',
        role: 'VP of Partnerships',
        email: 's.takahashi@kurobiotech.jp',
        status: 'Active',
        accountCreated: 'Sep 22, 2026',
        usedTokens: '1,420',
        lastActive: 'Nov 28, 2026',
        location: 'Osaka, Japan',
        purchasedPacks: [
          {
            id: 'pack-supply-risk-full',
            title: 'Tier-1 Component & Mineral Supply Risk: full report',
            description:
              'Assesses critical mineral refining exposure, supplier concentration and backup sourcing.',
            pages: 64,
          },
          {
            id: 'pack-apac-reg-notes',
            title: 'Analyst briefing notes',
            description:
              'Key APAC regulatory milestones and compliance readiness guidance for suppliers.',
            pages: 12,
          },
        ],
        libraryItems: [
          {
            id: 'lib-sora-1',
            title: 'Critical Minerals Supply Risk Review',
            category: 'Risk Intelligence',
            pages: 20,
            generatedAt: '28 Nov 2026',
          },
        ],
        savedItems: [
          {
            id: 'saved-sora-1',
            title: 'Supply Chain Risk Assessment',
            description: 'Lithium supplier exposure by country',
            savedAt: '28 Nov 2026',
          },
        ],
      },
      {
        id: 'user-kenji',
        name: 'Kenji Sato',
        role: 'Strategy Analyst',
        email: 'kenji.sato@kurobiotech.jp',
        status: 'Active',
        accountCreated: 'Oct 03, 2026',
        usedTokens: '770',
        lastActive: 'Nov 27, 2026',
        location: 'Tokyo, Japan',
        purchasedPacks: [
          {
            id: 'pack-bio-full',
            title: 'Sustainable & Bio-Based Formulation Outlook',
            description:
              'Benchmarks bio-based active ingredients, commercial readiness and supplier capacity.',
            pages: 48,
          },
        ],
        libraryItems: [
          {
            id: 'lib-kenji-1',
            title: 'Bio-Based Supply Readiness Benchmark',
            category: 'Market Insights',
            pages: 14,
            generatedAt: '24 Nov 2026',
          },
        ],
        savedItems: [],
      },
    ],
  },
  {
    id: 'org-finbridge',
    name: 'FinBridge Systems',
    industry: 'Enterprise SaaS',
    planName: 'Enterprise',
    employeesCount: '520',
    country: 'India',
    createdAt: 'Aug 11, 2026',
    availableCredits: '24,150+',
    creditsUsed: '3,410',
    users: [
      {
        id: 'user-kiran',
        name: 'Kiran Deshmukh',
        role: 'Chief of Staff',
        email: 'kiran@finbridge.co',
        status: 'Active',
        accountCreated: 'Aug 11, 2026',
        usedTokens: '3,410',
        lastActive: 'Nov 30, 2026',
        location: 'Mumbai, India',
        purchasedPacks: [
          {
            id: 'pack-auto-del-full',
            title: 'Autonomous Delivery Platforms Outlook: full report',
            description:
              'Covers L4 last-mile autonomous deployments, unit economics and municipal permits.',
            pages: 56,
          },
          {
            id: 'pack-auto-del-summary',
            title: 'Executive summary',
            description:
              'Key corridor milestones and partner landscape takeaways on a few pages.',
            pages: 8,
          },
        ],
        libraryItems: [
          {
            id: 'lib-kiran-1',
            title: 'Autonomous Delivery Corridor Compliance Brief',
            category: 'Compliance Monitor',
            pages: 16,
            generatedAt: '29 Nov 2026',
          },
        ],
        savedItems: [
          {
            id: 'saved-kiran-1',
            title: 'Autonomous Delivery Platforms',
            description: 'L4 last-mile regulatory milestones across corridors',
            savedAt: '30 Nov 2026',
          },
        ],
      },
    ],
  },
  {
    id: 'org-dhakacargo',
    name: 'Dhaka Cargo Link',
    industry: 'Logistics & Supply Chain',
    planName: 'Basic',
    employeesCount: '85',
    country: 'Bangladesh',
    createdAt: 'Nov 04, 2026',
    availableCredits: '1,940+',
    creditsUsed: '312',
    users: [
      {
        id: 'user-nadia',
        name: 'Nadia Chowdhury',
        role: 'Operations Director',
        email: 'nadia@dhakacargo.com',
        status: 'Active',
        accountCreated: 'Nov 04, 2026',
        usedTokens: '312',
        lastActive: 'Dec 01, 2026',
        location: 'Dhaka, Bangladesh',
        purchasedPacks: [
          {
            id: 'pack-solid-state-full',
            title: 'Solid-State Battery Partner Map: full report',
            description:
              'Tracks pilot line schedules, cell chemistry readiness and localisation incentives.',
            pages: 52,
          },
        ],
        libraryItems: [
          {
            id: 'lib-nadia-1',
            title: 'Solid-State Battery Partner Map',
            category: 'Corporate 360',
            pages: 16,
            generatedAt: '30 Nov 2026',
          },
        ],
        savedItems: [
          {
            id: 'saved-nadia-1',
            title: 'Solid-State Battery R&D',
            description: 'Pilot line timelines for the top five cell makers',
            savedAt: '30 Nov 2026',
          },
        ],
      },
    ],
  },
];
