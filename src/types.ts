export type DashboardMode = 'admin' | 'coach';

export interface AuthSession {
  name: string;
  email: string;
}

export type MenuKey =
  | 'organization-request'
  | 'growth-coaches'
  | 'plans'
  | 'agents'
  | 'agent-metrics'
  | 'tools'
  | 'organizations'
  | 'active-members';

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface OrganizationRequest {
  id: string;
  userName: string;
  email: string;
  role: string;
  organization: string;
  employeesCount: string;
  country: string;
  requestedAt: string;
  status: RequestStatus;
}

export interface GrowthCoach {
  id: string;
  name: string;
  email?: string;
  title: string;
  yearsOfExperience: number;
  affiliation: string;
  about: string;
  avatarUrl?: string;
  goodFitWhen: string[];
  expertise: string[];
  status?: 'active' | 'deactivated';
  passwordSetupStatus?: 'pending' | 'completed';
  passwordResetToken?: string;
}

export type AgentStatus = 'draft' | 'published';

export type AgentVisibility = 'private' | 'team' | 'public';

export type AgentKnowledgeType =
  | 'files'
  | 'website'
  | 'database'
  | 'google-drive'
  | 'notion'
  | 'sharepoint'
  | 'api';

export interface AgentKnowledgeSource {
  id: string;
  type: AgentKnowledgeType;
  name: string;
  detail: string;
  sizeLabel?: string;
}

export type McpTransport = 'streamable-http' | 'sse' | 'stdio';

export type McpAuthType = 'none' | 'bearer' | 'api-key' | 'oauth2';

export interface McpToolConfig {
  id: string;
  name: string;
  category: string;
  description: string;
  transport: McpTransport;
  serverUrl: string;
  command?: string;
  args?: string;
  authType: McpAuthType;
  authHeaderName?: string;
  apiKey?: string;
  envVars?: string;
  scope: string;
  rateLimit: string;
  capabilities: string[];
  connected: boolean;
}

export interface AgentToolConfig {
  id: string;
  name: string;
  category?: string;
  description: string;
  enabled: boolean;
  transport?: McpTransport;
  endpoint?: string;
  scope?: string;
  rateLimit?: string;
  capabilities?: string[];
  selectedSubtools?: string[];
}

export interface AgentMemoryConfig {
  rememberConversations: boolean;
  rememberUserPreferences: boolean;
  sessionOnly: boolean;
  retentionDays: '7' | '30' | '90' | 'unlimited';
}

export interface AgentModelConfig {
  model: string;
  temperature: number;
  reasoning: 'low' | 'medium' | 'high';
  streaming: boolean;
}

export interface AgentPermissionsConfig {
  allowedRoles: string[];
  dataAccessScope: 'workspace' | 'approved-knowledge' | 'web-and-workspace';
  requireHumanApproval: boolean;
  auditLogging: boolean;
}

/** A titled block of agent instructions added from "Add instruction field". */
export interface InstructionSection {
  id: string;
  title: string;
  content: string;
}

export interface AgentInstructionsConfig {
  /** Markdown system prompt describing role, goal, responsibilities and rules. */
  systemPrompt?: string;
  /** Main task / how the agent should work (builder "Agent instructions" field). */
  agentInstructions?: string;
  /** Guardrails (builder "Limitations and restrictions" field). */
  limitations?: string;
  /** Extra titled instruction fields (Goal, Tone & style, Output format, custom...). */
  extraSections?: InstructionSection[];
  /** Legacy structured fields; folded into the builder fields when an agent is opened. */
  role?: string;
  goal?: string;
  responsibilities?: string[];
  rules?: string[];
}

/** A capability the agent can perform, listed under "AI skills" in the builder. */
export interface AgentSkill {
  id: string;
  title: string;
  description: string;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  category?: string;
  visibility?: AgentVisibility;
  status?: AgentStatus;
  /** ISO time the agent was last saved from the builder. */
  updatedAt?: string;
  avatarUrl?: string;
  avatarVariant?: number;
  instructions?: AgentInstructionsConfig;
  skills?: AgentSkill[];
  knowledgeSources?: AgentKnowledgeSource[];
  tools?: AgentToolConfig[];
  memory?: AgentMemoryConfig;
  modelConfig?: AgentModelConfig;
  permissions?: AgentPermissionsConfig;
  mdFileName?: string;
  mdFileSize?: number;
  mdContent?: string;
}

export interface Plan {
  id: string;
  name: string;
  price: string;
  yearlyPrice?: string;
  billingCycle: string;
  tokens?: string;
  yearlyTokens?: string;
  description: string;
  details: string[];
  agentIds: string[];
}

export interface ProjectConversationTurn {
  id: string;
  senderType: 'user' | 'coach' | 'agent';
  senderName: string;
  roleLabel: string;
  timestamp: string;
  content: string;
}

export interface ProjectAgentOutcome {
  id: string;
  agentName: string;
  agentRole: string;
  promptedTask: string;
  outputDelivered: string;
  gapOrLimitation: string;
  tokensUsed: string;
  ranAt: string;
}

export interface ProjectBlocker {
  id: string;
  title: string;
  detail: string;
}

export interface ReferenceCaseStudy {
  id: string;
  code: string;
  title: string;
  regionOrSector: string;
  outcomeMetric: string;
  problem: string;
  approach: string;
  result: string;
}

export interface CoachRequestMessage {
  id: string;
  senderName: string;
  senderRole: string;
  senderEmail: string;
  organization: string;
  hub: string;
  projectTitle: string;
  contextPack: string;
  message: string;
  sentAt: string;
  redirectUrl: string;
  projectSummary: string;
  objective?: string;
  blockers?: ProjectBlocker[];
  agentsInvolved: string[];
  agentOutcomes?: ProjectAgentOutcome[];
  caseStudies?: ReferenceCaseStudy[];
  coachFocus?: string[];
  conversation: ProjectConversationTurn[];
}

export interface PurchasedKnowledgePack {
  id: string;
  title: string;
  description: string;
  pages: number;
}

export interface LibraryItem {
  id: string;
  title: string;
  category: string;
  pages: number;
  generatedAt: string;
}

export interface SavedItem {
  id: string;
  title: string;
  description: string;
  savedAt: string;
}

export interface OrganizationUser {
  id: string;
  name: string;
  role: string;
  email: string;
  status: 'Active' | 'Invited';
  accountCreated: string;
  usedTokens: string;
  lastActive: string;
  location: string;
  purchasedPacks: PurchasedKnowledgePack[];
  libraryItems: LibraryItem[];
  savedItems: SavedItem[];
}

export interface Organization {
  id: string;
  name: string;
  industry: string;
  planName: string;
  employeesCount: string;
  country: string;
  createdAt: string;
  availableCredits: string;
  creditsUsed: string;
  users: OrganizationUser[];
}
