import type {
  Agent,
  CoachRequestMessage,
  GrowthCoach,
  McpToolConfig,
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
    updatedAt: '2026-12-09T16:20:00',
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
    skills: [
      {
        id: 'skill-market-sizing',
        title: 'Market sizing',
        description:
          'Estimate addressable demand for a region using top-down and bottom-up methods.',
      },
      {
        id: 'skill-regulatory-check',
        title: 'Regulatory readiness check',
        description:
          'List licensing, tariff, and compliance steps required before launch.',
      },
      {
        id: 'skill-entry-plan',
        title: 'Phased entry plan',
        description:
          'Rank launch cities and sequence the rollout into phases with milestones.',
      },
    ],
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
    updatedAt: '2026-12-08T11:05:00',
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
    updatedAt: '2026-12-04T09:40:00',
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
    updatedAt: '2026-11-28T14:15:00',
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
    updatedAt: '2026-11-21T10:30:00',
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

export const INITIAL_MCP_TOOLS: McpToolConfig[] = [
  {
    id: 'google-search',
    name: 'Google Search',
    category: 'Search & Research',
    description:
      'Search live regional news, regulations, and competitor listings via MCP web search.',
    transport: 'streamable-http',
    serverUrl: 'https://mcp.frostatlas.io/google-search/mcp',
    authType: 'api-key',
    authHeaderName: 'x-api-key',
    apiKey: 'fa-gsearch-live-••••91a4',
    envVars: 'GOOGLE_CSE_ID=south-asia-market\nSAFE_SEARCH=moderate',
    scope: 'Public web & market filings',
    rateLimit: '30 req/min',
    capabilities: ['web_search', 'news_lookup', 'regulatory_check'],
    connected: true,
  },
  {
    id: 'weather-api',
    name: 'Weather API',
    category: 'Search & Research',
    description:
      'Fetch regional weather alerts for fleet corridors and logistics route planning.',
    transport: 'streamable-http',
    serverUrl: 'https://mcp.frostatlas.io/weather/mcp',
    authType: 'bearer',
    authHeaderName: 'Authorization',
    apiKey: 'mcp_weather_••••482c',
    scope: 'Regional route forecasts',
    rateLimit: '60 req/min',
    capabilities: ['route_forecast', 'weather_alerts'],
    connected: true,
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'Communication & Alerts',
    description:
      'Post action digests, escalation alerts, and launch summaries to Slack channels.',
    transport: 'sse',
    serverUrl: 'https://mcp.frostatlas.io/slack/sse',
    authType: 'oauth2',
    authHeaderName: 'Authorization',
    apiKey: 'xoxb-••••7740',
    envVars: 'SLACK_TEAM_ID=T08FROST\nDEFAULT_CHANNEL=#expansion-updates',
    scope: '#expansion-updates',
    rateLimit: '15 msg/hr',
    capabilities: ['post_message', 'list_channels', 'read_thread'],
    connected: true,
  },
  {
    id: 'email',
    name: 'Email',
    category: 'Communication & Alerts',
    description:
      'Draft and dispatch structured stakeholder memos and executive briefing emails.',
    transport: 'streamable-http',
    serverUrl: 'https://mcp.frostatlas.io/email/mcp',
    authType: 'bearer',
    authHeaderName: 'Authorization',
    apiKey: 'smtp_mcp_••••310e',
    envVars: 'SMTP_FROM=briefs@frostatlas.io',
    scope: 'Approved organization domains',
    rateLimit: '20 emails/hr',
    capabilities: ['draft_email', 'send_digest'],
    connected: true,
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'Engineering & DevOps',
    description:
      'Inspect product specs, release notes, and pricing calculator repositories.',
    transport: 'streamable-http',
    serverUrl: 'https://api.githubcopilot.com/mcp/',
    authType: 'bearer',
    authHeaderName: 'Authorization',
    apiKey: 'ghp_••••84df',
    scope: 'Read-only org repositories',
    rateLimit: '40 req/min',
    capabilities: ['get_file', 'search_issues', 'list_releases'],
    connected: true,
  },
  {
    id: 'postgres-warehouse',
    name: 'PostgreSQL Warehouse',
    category: 'Knowledge & Data',
    description:
      'Query read-only market tables, EV registration metrics, and cohort views safely.',
    transport: 'stdio',
    serverUrl: '',
    command: 'npx',
    args: '-y @modelcontextprotocol/server-postgres postgresql://ro@db.internal:5432/growth',
    authType: 'none',
    envVars: 'PGSSLMODE=require\nSTATEMENT_TIMEOUT_MS=8000',
    scope: 'Read-only analytics views',
    rateLimit: '25 queries/min',
    capabilities: ['query_readonly', 'describe_schema'],
    connected: false,
  },
  {
    id: 'notion-workspace',
    name: 'Notion Workspace',
    category: 'Knowledge & Data',
    description:
      'Search regional expansion wikis, buyer interview transcripts, and launch SOPs.',
    transport: 'streamable-http',
    serverUrl: 'https://mcp.notion.com/mcp',
    authType: 'oauth2',
    authHeaderName: 'Authorization',
    scope: 'Approved workspace pages',
    rateLimit: '30 req/min',
    capabilities: ['search_pages', 'read_database', 'append_notes'],
    connected: false,
  },
  {
    id: 'google-drive-mcp',
    name: 'Google Drive',
    category: 'Knowledge & Data',
    description:
      'Read board templates, market sizing sheets, and shared partner pitch folders.',
    transport: 'streamable-http',
    serverUrl: 'https://mcp.frostatlas.io/gdrive/mcp',
    authType: 'oauth2',
    authHeaderName: 'Authorization',
    apiKey: 'gdrive_oauth_••••29a1',
    scope: 'Executive Decks & Playbooks',
    rateLimit: '40 req/min',
    capabilities: ['search_files', 'read_doc', 'list_folders'],
    connected: true,
  },
  {
    id: 'salesforce-crm',
    name: 'Salesforce CRM',
    category: 'CRM & Operations',
    description:
      'Look up partner accounts, enterprise pipeline stages, and pilot deal notes.',
    transport: 'sse',
    serverUrl: 'https://mcp.salesforce.internal/sse',
    authType: 'oauth2',
    authHeaderName: 'Authorization',
    scope: 'Enterprise & Partner Accounts',
    rateLimit: '25 req/min',
    capabilities: ['get_account', 'query_pipeline', 'log_activity'],
    connected: false,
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
    objective:
      'Finalize a capital-efficient shortlist of 3–5 commercial EV charging partners for Germany and France ahead of Q1 2027 pilot launches.',
    blockers: [
      {
        id: 'blk-1-1',
        title: 'Tier-1 vs. regional operator trade-off',
        detail:
          'Finance flagged heavy minimum Year-1 utilization guarantees from nationwide Tier-1 networks, but the team is unsure whether regional CPOs can sustain inter-city corridor routes.',
      },
      {
        id: 'blk-1-2',
        title: 'OCPI roaming economics & SLA benchmarks',
        detail:
          'Agent market filings lacked realistic bilateral revenue-share ranges and SLA uptime terms used by regional depot partners in Western Europe.',
      },
      {
        id: 'blk-1-3',
        title: 'Grid connection lead-time sequencing',
        detail:
          'Municipal curb-side permitting delays differ sharply between North Rhine-Westphalia and Île-de-France; VoltGrid needs an operator-first launch order.',
      },
    ],
    agentsInvolved: ['Market Entry Analyst', 'Channel & Partner Strategist'],
    agentOutcomes: [
      {
        id: 'ao-1-1',
        agentName: 'Market Entry Analyst',
        agentRole: 'Market Research Agent',
        promptedTask:
          'Map charging operator density, permitting lead times, and regional fleet depot readiness across Germany and France.',
        outputDelivered:
          'Profiled 14 active CPOs across NRW, Bavaria, and Île-de-France and ranked 5 regional networks already holding permitted depot grid capacity.',
        gapOrLimitation:
          'Public filings did not disclose commercial revenue-share splits or multi-year SLA penalty floors.',
        tokensUsed: '2,450 tokens',
        ranAt: 'Today, 10:52 AM',
      },
      {
        id: 'ao-1-2',
        agentName: 'Channel & Partner Strategist',
        agentRole: 'Partnership Strategy Agent',
        promptedTask:
          'Compare Tier-1 national co-branding contracts against regional operator revenue-share structures on upfront capex exposure.',
        outputDelivered:
          'Built a partner scoring matrix showing regional CPOs reduce upfront minimum guarantees by 45–60% when paired with OCPI open roaming.',
        gapOrLimitation:
          'Needs executive judgment on minimum daily utilization thresholds before scoring final candidates.',
        tokensUsed: '1,890 tokens',
        ranAt: 'Today, 11:08 AM',
      },
    ],
    caseStudies: [
      {
        id: 'cs-1-1',
        code: 'Case Study 01',
        title: 'Regional CPO Anchor Strategy for Commercial EV Fleets',
        regionOrSector: 'Germany & Benelux · Fleet Infrastructure',
        outcomeMetric: '38% lower Year-1 capex lock-up',
        problem:
          'A mid-market commercial EV operator stalled negotiations with Tier-1 charging networks over rigid 60% utilization guarantees across 120 bays.',
        approach:
          'Shifted to three regional depot operators in NRW on a revenue-share contract while enforcing OCPI 2.2.1 roaming for inter-city highway top-ups.',
        result:
          'Launched commercial operations 5 months ahead of national permitting timelines and preserved $1.8M in working capital.',
      },
      {
        id: 'cs-1-2',
        code: 'Case Study 02',
        title: 'Sequenced Cross-Border Rollout Across Germany & France',
        regionOrSector: 'Western Europe · Commercial Mobility',
        outcomeMetric: '99.2% corridor uptime in Year 1',
        problem:
          'Dual-country launches bogged down simultaneously due to French municipal curb-side waitlists lasting 9–14 months.',
        approach:
          'Sequenced Germany Q1 via already-permitted logistics depots first, using Q1–Q2 telemetry to underwrite Q3 French partner commitments.',
        result:
          'Eliminated idle hardware depreciation and hit breakeven utilization 2 quarters earlier than the parallel launch model.',
      },
    ],
    coachFocus: [
      'Align on the Germany Q1 vs. France Q3 staggered entry sequence using pre-permitted depot partners.',
      'Establish OCPI open roaming and flexible SLA clauses as mandatory shortlist filters.',
      'Score the top 5 regional operators jointly so Elsita can present a clean capex case to finance.',
    ],
    conversation: [
      {
        id: 'conv-1-7',
        senderType: 'user',
        senderName: 'Elsita John',
        roleLabel: 'VP Market Expansion',
        timestamp: 'Today, 11:42 AM',
        content:
          'We are shortlisting EV charging partners in Germany and France for 2027. Shared our project context and Competitor Benchmark findings above — could we review the market entry plan and score the regional vs. Tier-1 approach together?',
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
    objective:
      'Define the phase-1 dealer footprint and state incentive priority across India, Bangladesh, and Sri Lanka.',
    blockers: [
      {
        id: 'blk-2-1',
        title: 'CBU import tariff vs. CKD local assembly split',
        detail:
          'Agent tariff tables highlight steep duties in Bangladesh unless localized CKD assembly crosses 35% value addition, creating supply-chain uncertainty.',
      },
      {
        id: 'blk-2-2',
        title: 'Dealer working-capital payoff without battery swaps',
        detail:
          'Financial projections show Tier-2 dealers hesitate on floor financing unless third-party battery swapping partners share site leases.',
      },
    ],
    agentsInvolved: ['Market Entry Analyst', 'Financial Modeler'],
    agentOutcomes: [
      {
        id: 'ao-2-1',
        agentName: 'Market Entry Analyst',
        agentRole: 'Market Research Agent',
        promptedTask:
          'Compare state-level EV two-wheeler incentives in India with import duty schedules in Bangladesh and Sri Lanka.',
        outputDelivered:
          'Mapped Maharashtra, Tamil Nadu, and Gujarat as highest net-margin states and flagged Bangladesh CKD assembly thresholds.',
        gapOrLimitation:
          'Did not capture informal dealer credit norms across Tier-2 cities.',
        tokensUsed: '1,920 tokens',
        ranAt: 'Today, 9:59 AM',
      },
      {
        id: 'ao-2-2',
        agentName: 'Financial Modeler',
        agentRole: 'Unit Economics Agent',
        promptedTask:
          'Model 24-month dealer breakeven periods across Tier-1 and Tier-2 markets under direct sale vs. battery-swapping co-location.',
        outputDelivered:
          'Calculated 4-month faster dealer payback when swapping kiosks share showroom rent.',
        gapOrLimitation:
          'Needs coach guidance on partner incentives to pitch swap operators.',
        tokensUsed: '1,640 tokens',
        ranAt: 'Today, 10:06 AM',
      },
    ],
    caseStudies: [
      {
        id: 'cs-2-1',
        code: 'Case Study 01',
        title: 'Anchor-State Expansion Before Cross-Border CKD',
        regionOrSector: 'South Asia · Electric Two-Wheelers',
        outcomeMetric: '4.2-month faster dealer breakeven',
        problem:
          'A regional 2W EV OEM spread initial inventory across 4 countries simultaneously, stranding spares and stalling dealer profitability.',
        approach:
          'Concentrated Year-1 dealers in two high-subsidy Indian corridors paired with co-located swap stations before triggering Bangladesh CKD.',
        result:
          'Scaled to 42 profitable dealers in 9 months and financed export SKUs out of positive domestic unit cashflow.',
      },
    ],
    coachFocus: [
      'Prioritize India Tier-1/Tier-2 anchor states before committing to Bangladesh CKD CapEx.',
      'Structure a sample dealer margin + swap co-location pitch deck.',
    ],
    conversation: [
      {
        id: 'conv-2-7',
        senderType: 'user',
        senderName: 'Arjun Mehta',
        roleLabel: 'Head of Strategy',
        timestamp: 'Today, 10:15 AM',
        content:
          'Planning electric two- and three-wheeler launch and dealer distribution across India, Bangladesh, and Sri Lanka. Looking for guidance on phased rollout and state incentive comparison.',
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
    objective:
      'Establish bankable clean-tech financing and fuel-offtake terms to bridge the diesel-to-hydrogen TCO gap.',
    blockers: [
      {
        id: 'blk-3-1',
        title: 'Offtake price lock-in vs. spot diesel volatility',
        detail:
          'Logistics partners refuse long-term hydrogen contracts above $4.50/kg without sovereign carbon toll waivers.',
      },
    ],
    agentsInvolved: ['Financial Modeler', 'Executive Brief Writer'],
    agentOutcomes: [
      {
        id: 'ao-3-1',
        agentName: 'Financial Modeler',
        agentRole: 'Unit Economics Agent',
        promptedTask:
          'Compute exact $/kg green H2 parity price for 40-ton trucks running 600 km daily routes.',
        outputDelivered:
          'Found parity occurs at $4.20/kg H2 when bundling 35% capex grants and zero-emission toll exemptions.',
        gapOrLimitation:
          'Requires commercial structuring for residual truck buyback guarantees.',
        tokensUsed: '2,110 tokens',
        ranAt: 'Yesterday, 4:11 PM',
      },
      {
        id: 'ao-3-2',
        agentName: 'Executive Brief Writer',
        agentRole: 'Briefing Agent',
        promptedTask:
          'Draft a financing structure memo comparing corridor leasing, offtake floors, and OEM uptime bundles.',
        outputDelivered:
          'Produced a two-page green corridor leasing comparison for board review.',
        gapOrLimitation:
          'Lender covenant appetite needs coach validation prior to bank outreach.',
        tokensUsed: '1,340 tokens',
        ranAt: 'Yesterday, 4:22 PM',
      },
    ],
    caseStudies: [
      {
        id: 'cs-3-1',
        code: 'Case Study 01',
        title: 'Pay-Per-Km Corridor Leasing for Heavy Freight',
        regionOrSector: 'Central Europe · Heavy-Duty Decarbonisation',
        outcomeMetric: '91% fleet utilization from Month 3',
        problem:
          'Fleet buyers declined upfront fuel-cell truck purchases due to H2 refueling uncertainty and residual value risk.',
        approach:
          'Bundled chassis, H2 fuel cap at $4.25/kg, and maintenance into a single per-kilometer operating lease backed by municipal freight grants.',
        result:
          'Closed 35 heavy-duty trucks on a 5-year corridor contract with zero balance-sheet impairment.',
      },
    ],
    coachFocus: [
      'Validate pay-per-km bundled lease terms that shield fleet operators from fuel spikes.',
      'Align OEM buyback floors with clean-tech lender requirements.',
    ],
    conversation: [
      {
        id: 'conv-3-7',
        senderType: 'user',
        senderName: 'Elsita John',
        roleLabel: 'VP Market Expansion',
        timestamp: 'Yesterday, 4:30 PM',
        content:
          'Reviewing the 2030 cost gap between fuel cell and diesel heavy-duty freight trucks. Need help structuring clean-tech financing and partnership incentives.',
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
    objective:
      'Assess JV / pack-assembly readiness among the top 5 solid-state cell makers ahead of 2027–2028 contracting.',
    blockers: [
      {
        id: 'blk-4-1',
        title: 'Minimum annual GWh commitment mismatch',
        detail:
          'Tier-1 cell makers insist on multi-year volume take-or-pay clauses exceeding Dhaka Cargo Link’s initial light commercial demand.',
      },
    ],
    agentsInvolved: ['Market Entry Analyst', 'Channel & Partner Strategist'],
    agentOutcomes: [
      {
        id: 'ao-4-1',
        agentName: 'Market Entry Analyst',
        agentRole: 'Market Research Agent',
        promptedTask:
          'Identify solid-state cell suppliers with confirmed commercial pilot lines prior to 2028.',
        outputDelivered:
          'Shortlisted three suppliers commissioning 1–2 GWh lines between late 2026 and 2027.',
        gapOrLimitation:
          'Does not verify customs incentives for semi-finished cell import vs. module bonding.',
        tokensUsed: '1,780 tokens',
        ranAt: 'Yesterday, 1:06 PM',
      },
      {
        id: 'ao-4-2',
        agentName: 'Channel & Partner Strategist',
        agentRole: 'Partnership Strategy Agent',
        promptedTask:
          'Outline joint pack-assembly criteria, minimum volume thresholds, and warranty liabilities.',
        outputDelivered:
          'Mapped warranty split options and tooling co-investment gates across the top five suppliers.',
        gapOrLimitation:
          'Needs negotiation strategy for lowering Year-1 minimum volume minimums.',
        tokensUsed: '1,510 tokens',
        ranAt: 'Yesterday, 1:14 PM',
      },
    ],
    caseStudies: [
      {
        id: 'cs-4-1',
        code: 'Case Study 01',
        title: 'Consortium Purchasing for Pilot Solid-State Packs',
        regionOrSector: 'South & Southeast Asia · Battery Assembly',
        outcomeMetric: '40% lower minimum volume floor',
        problem:
          'Mid-scale commercial pack assemblers were priced out of Tier-1 cell allocations due to 500 MWh minimum annual contracts.',
        approach:
          'Formed a shared multi-fleet demand consortium for module testing and negotiated stepped milestone volumes over 30 months.',
        result:
          'Secured pilot sample allocations in Q4 2026 while deferring dedicated localisation capex until C-sample validation.',
      },
    ],
    coachFocus: [
      'Structure stepped volume commitments to protect working capital during pilot qualification.',
      'Review pack-level thermal warranty liabilities before supplier technical audits.',
    ],
    conversation: [
      {
        id: 'conv-4-7',
        senderType: 'user',
        senderName: 'Nadia Chowdhury',
        roleLabel: 'Operations Director',
        timestamp: 'Yesterday, 1:20 PM',
        content:
          'Evaluating pilot line timelines for the top five cell makers and comparing manufacturing localisation incentives. Would like a session on plant set-up readiness.',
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
    objective:
      'Clear municipal L4 last-mile operating permits and liability insurance sign-off prior to Q2 commercial pilots.',
    blockers: [
      {
        id: 'blk-5-1',
        title: 'Teleoperation failover ratio uncertainty',
        detail:
          'Compliance monitor outputs show 20 km/h speed limits, but municipal regulators vary on required remote-operator-to-bot staffing ratios.',
      },
    ],
    agentsInvolved: ['Market Entry Analyst', 'Executive Brief Writer'],
    agentOutcomes: [
      {
        id: 'ao-5-1',
        agentName: 'Market Entry Analyst',
        agentRole: 'Market Research Agent',
        promptedTask:
          'List municipal permit thresholds for supervised L4 sidewalk and low-speed road trials.',
        outputDelivered:
          'Compiled speed caps, teleoperation failover specs, and mandatory third-party liability insurance floors across 6 benchmark cities.',
        gapOrLimitation:
          'Unclear which municipal transport board holds primary sandbox sign-off in target districts.',
        tokensUsed: '1,690 tokens',
        ranAt: 'Nov 30, 2026',
      },
      {
        id: 'ao-5-2',
        agentName: 'Executive Brief Writer',
        agentRole: 'Briefing Agent',
        promptedTask:
          'Map regulatory approval lead times against Q2–Q4 commercial partner milestones.',
        outputDelivered:
          'Created a milestone dependency tracker flagging permitting critical-path risks in Q2.',
        gapOrLimitation:
          'Needs stakeholder engagement sequence for municipal mobility offices.',
        tokensUsed: '1,220 tokens',
        ranAt: 'Nov 30, 2026',
      },
    ],
    caseStudies: [
      {
        id: 'cs-5-1',
        code: 'Case Study 01',
        title: 'Closed-Campus-to-Corridor L4 Sandbox Escalation',
        regionOrSector: 'India & Singapore · Autonomous Logistics',
        outcomeMetric: 'Permit cycle shortened from 9 to 4 months',
        problem:
          'Full citywide autonomous sidewalk permits stalled indefinitely over pedestrian right-of-way liability questions.',
        approach:
          'Secured closed industrial campus and university corridor permits first, logging 15,000 incident-free deliveries as regulatory safety evidence.',
        result:
          'Won conditional mixed-traffic corridor expansion within 4 months with insurer pre-approval.',
      },
    ],
    coachFocus: [
      'Sequence private campus / logistics park pilots ahead of open municipal streets.',
      'Standardize teleoperation SLA metrics to accelerate insurer underwriting.',
    ],
    conversation: [
      {
        id: 'conv-5-7',
        senderType: 'user',
        senderName: 'Kiran Deshmukh',
        roleLabel: 'Chief of Staff',
        timestamp: 'Nov 30, 2026',
        content:
          'Checking L4 last-mile autonomous logistics regulatory milestones across target corridors before finalising our commercial roadmap.',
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
    objective:
      'De-risk lithium and precursor single-country refining exposure below 40% while containing Q1 unit cost escalation.',
    blockers: [
      {
        id: 'blk-6-1',
        title: '2.4% landed cost bump vs. customer passthrough cap',
        detail:
          'Qualified Australian and ASEAN converters satisfy origin diversification rules, but procurement cannot absorb the Q1 unit cost premium under fixed OEM contracts.',
      },
    ],
    agentsInvolved: ['Channel & Partner Strategist', 'Financial Modeler'],
    agentOutcomes: [
      {
        id: 'ao-6-1',
        agentName: 'Channel & Partner Strategist',
        agentRole: 'Partnership Strategy Agent',
        promptedTask:
          'Audit Tier-1 lithium refining bottlenecks and identify qualified secondary converters.',
        outputDelivered:
          'Identified 72% single-jurisdiction refining exposure and qualified two Australian/ASEAN converters to cut concentration below 40%.',
        gapOrLimitation:
          'Does not model spot contract flexibility or supplier ramp penalties.',
        tokensUsed: '1,840 tokens',
        ranAt: 'Nov 28, 2026',
      },
      {
        id: 'ao-6-2',
        agentName: 'Financial Modeler',
        agentRole: 'Unit Economics Agent',
        promptedTask:
          'Quantify net landed cost impact of dual-sourcing adjusted for tariff eligibility benefits.',
        outputDelivered:
          'Modeled a +2.4% Q1 landed unit cost variance that breaks even once diversified-origin tariff rebates apply.',
        gapOrLimitation:
          'Needs commercial script to renegotiate temporary cost-sharing corridors with anchor OEMs.',
        tokensUsed: '1,590 tokens',
        ranAt: 'Nov 28, 2026',
      },
    ],
    caseStudies: [
      {
        id: 'cs-6-1',
        code: 'Case Study 01',
        title: 'Tariff-Linked Dual-Sourcing Collar Agreements',
        regionOrSector: 'Japan & APAC · Critical Minerals',
        outcomeMetric: 'Concentration cut from 74% to 35%',
        problem:
          'OEM customers demanded mineral origin diversification without accepting open-ended commodity surcharges.',
        approach:
          'Introduced a 70/30 volume split paired with a ±2% cost-collar clause explicitly offset by bilateral FTA tariff exemptions.',
        result:
          'Onboarded two regional converters in one quarter while keeping net OEM invoice prices unchanged.',
      },
    ],
    coachFocus: [
      'Design a 70/30 dual-source transition collar linking ASEAN tariff credits to OEM price stability.',
      'Prioritize converter qualification samples for next-quarter contract sign-off.',
    ],
    conversation: [
      {
        id: 'conv-6-7',
        senderType: 'user',
        senderName: 'Sora Takahashi',
        roleLabel: 'VP of Partnerships',
        timestamp: 'Nov 28, 2026',
        content:
          'Mapped lithium supplier exposure by country and critical mineral sourcing risks. Requesting a review of supplier resilience options for next quarter.',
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
