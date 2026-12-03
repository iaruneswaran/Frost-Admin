import type {
  Agent,
  CoachRequestMessage,
  GrowthCoach,
  MemberRequest,
  Organization,
  Plan,
} from '../types';

export const ATLAS_V2_URL = 'https://frost-ai.vizru-aix.workers.dev/atlas-v2';

export const INITIAL_MEMBER_REQUESTS: MemberRequest[] = [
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
    title: 'Growth coach',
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
  },
  {
    id: 'coach-2',
    name: 'Marcus Lindqvist',
    title: 'Growth coach',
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
  },
  {
    id: 'coach-3',
    name: 'Ananya Sen',
    title: 'Growth coach',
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
  },
];

export const INITIAL_AGENTS: Agent[] = [
  {
    id: 'agent-1',
    name: 'Market Entry Analyst',
    description:
      'Researches regional demand, competitor presence, and regulatory requirements for new territory launches.',
    mdFileName: 'market-entry-analyst.md',
  },
  {
    id: 'agent-2',
    name: 'Distribution Planner',
    description:
      'Maps dealer territories, logistics hubs, and phased rollout schedules across target cities.',
    mdFileName: 'distribution-planner.md',
  },
  {
    id: 'agent-3',
    name: 'Financial Modeler',
    description:
      'Builds unit economics scenarios, cash runway forecasts, and pricing sensitivity tables.',
    mdFileName: 'financial-modeler.md',
  },
  {
    id: 'agent-4',
    name: 'Customer Discovery Assistant',
    description:
      'Synthesizes interview transcripts into recurring buyer objections and positioning recommendations.',
    mdFileName: 'customer-discovery.md',
  },
  {
    id: 'agent-5',
    name: 'Executive Brief Writer',
    description:
      'Compiles weekly board updates, expansion memos, and partner readiness checklists.',
    mdFileName: 'executive-brief-writer.md',
  },
];

export const INITIAL_PLANS: Plan[] = [
  {
    id: 'plan-basic',
    name: 'Basic',
    price: '₹3,999',
    billingCycle: 'per month',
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
    billingCycle: 'per month',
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
    billingCycle: 'per month',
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
    senderRole: 'Member',
    organization: 'VoltGrid Mobility',
    hub: 'Automotive & Mobility Hub',
    projectTitle: 'EV Market Expansion 2027',
    contextPack: 'Competitor Analysis • EV Charging Market Outlook: Germany',
    message:
      'We are shortlisting EV charging partners in Germany and France for 2027. Shared our project context and Competitor Benchmark findings — could we review the market entry plan?',
    sentAt: 'Today, 11:42 AM',
    redirectUrl: ATLAS_V2_URL,
  },
  {
    id: 'msg-2',
    senderName: 'Arjun Mehta',
    senderRole: 'Member',
    organization: 'VoltGrid Mobility',
    hub: 'Automotive & Mobility Hub',
    projectTitle: 'South Asia EV Market Outlook 2030',
    contextPack: 'EV Policy and Incentives Tracker: South Asia',
    message:
      'Planning electric two- and three-wheeler launch and dealer distribution across India, Bangladesh, and Sri Lanka. Looking for guidance on phased rollout and state incentive comparison.',
    sentAt: 'Today, 10:15 AM',
    redirectUrl: ATLAS_V2_URL,
  },
  {
    id: 'msg-3',
    senderName: 'Elsita John',
    senderRole: 'Member',
    organization: 'VoltGrid Mobility',
    hub: 'Energy & Decarbonisation',
    projectTitle: 'Hydrogen Fleet Decarbonisation',
    contextPack: 'Business Valuation • Hydrogen Truck Total Cost of Ownership',
    message:
      'Reviewing the 2030 cost gap between fuel cell and diesel heavy-duty freight trucks. Need help structuring clean-tech financing and partnership incentives.',
    sentAt: 'Yesterday, 4:30 PM',
    redirectUrl: ATLAS_V2_URL,
  },
  {
    id: 'msg-4',
    senderName: 'Nadia Chowdhury',
    senderRole: 'Member',
    organization: 'Dhaka Cargo Link',
    hub: 'Automotive & Mobility Hub',
    projectTitle: 'Solid-State Battery R&D',
    contextPack: 'Corporate 360 • Solid-State Battery Partner Map',
    message:
      'Evaluating pilot line timelines for the top five cell makers and comparing manufacturing localisation incentives. Would like a session on plant set-up readiness.',
    sentAt: 'Yesterday, 1:20 PM',
    redirectUrl: ATLAS_V2_URL,
  },
  {
    id: 'msg-5',
    senderName: 'Kiran Deshmukh',
    senderRole: 'Member',
    organization: 'FinBridge Systems',
    hub: 'Automotive & Mobility Hub',
    projectTitle: 'Autonomous Delivery Platforms',
    contextPack: 'Compliance Monitor • SWOT Analysis',
    message:
      'Checking L4 last-mile autonomous logistics regulatory milestones across target corridors before finalising our commercial roadmap.',
    sentAt: 'Nov 30, 2026',
    redirectUrl: ATLAS_V2_URL,
  },
  {
    id: 'msg-6',
    senderName: 'Sora Takahashi',
    senderRole: 'Member',
    organization: 'Kuro BioTech',
    hub: 'Energy & Decarbonisation',
    projectTitle: 'Supply Chain Risk Assessment',
    contextPack: 'Risk Intelligence • Tier-1 Component Visibility',
    message:
      'Mapped lithium supplier exposure by country and critical mineral sourcing risks. Requesting a review of supplier resilience options for next quarter.',
    sentAt: 'Nov 28, 2026',
    redirectUrl: ATLAS_V2_URL,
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
    users: [
      {
        id: 'user-arjun',
        name: 'Arjun Mehta',
        role: 'Head of Strategy',
        email: 'arjun.mehta@voltgrid.in',
        status: 'Active',
        accountCreated: 'Oct 14, 2026',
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
      },
      {
        id: 'user-elsita',
        name: 'Elsita John',
        role: 'VP Market Expansion',
        email: 'elsita.john@voltgrid.in',
        status: 'Active',
        accountCreated: 'Oct 18, 2026',
        lastActive: 'Today, 11:42 AM',
        location: 'Bengaluru, India',
        purchasedPacks: [
          {
            id: 'pack-ev-germany-full',
            title: 'EV Charging Market Outlook: Germany — full report',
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
      },
      {
        id: 'user-rohan',
        name: 'Rohan Kulkarni',
        role: 'Distribution Lead',
        email: 'rohan.k@voltgrid.in',
        status: 'Invited',
        accountCreated: 'Nov 29, 2026',
        lastActive: 'Pending activation',
        location: 'Pune, India',
        purchasedPacks: [],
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
    users: [
      {
        id: 'user-sora',
        name: 'Sora Takahashi',
        role: 'VP of Partnerships',
        email: 's.takahashi@kurobiotech.jp',
        status: 'Active',
        accountCreated: 'Sep 22, 2026',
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
      },
      {
        id: 'user-kenji',
        name: 'Kenji Sato',
        role: 'Strategy Analyst',
        email: 'kenji.sato@kurobiotech.jp',
        status: 'Active',
        accountCreated: 'Oct 03, 2026',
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
    users: [
      {
        id: 'user-kiran',
        name: 'Kiran Deshmukh',
        role: 'Chief of Staff',
        email: 'kiran@finbridge.co',
        status: 'Active',
        accountCreated: 'Aug 11, 2026',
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
    users: [
      {
        id: 'user-nadia',
        name: 'Nadia Chowdhury',
        role: 'Operations Director',
        email: 'nadia@dhakacargo.com',
        status: 'Active',
        accountCreated: 'Nov 04, 2026',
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
      },
    ],
  },
];
