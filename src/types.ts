export type DashboardMode = 'admin' | 'coach';

export interface AuthSession {
  name: string;
  email: string;
}

export type MenuKey =
  | 'members-request'
  | 'growth-coaches'
  | 'plans'
  | 'agents'
  | 'organizations';

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface MemberRequest {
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
  title: string;
  yearsOfExperience: number;
  affiliation: string;
  about: string;
  avatarUrl?: string;
  goodFitWhen: string[];
  expertise: string[];
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  mdFileName?: string;
  mdFileSize?: number;
  mdContent?: string;
}

export interface Plan {
  id: string;
  name: string;
  price: string;
  billingCycle: string;
  description: string;
  details: string[];
  agentIds: string[];
}

export interface CoachRequestMessage {
  id: string;
  senderName: string;
  senderRole: string;
  organization: string;
  hub: string;
  projectTitle: string;
  contextPack: string;
  message: string;
  sentAt: string;
  redirectUrl: string;
}

export interface PurchasedKnowledgePack {
  id: string;
  title: string;
  description: string;
  pages: number;
}

export interface OrganizationUser {
  id: string;
  name: string;
  role: string;
  email: string;
  status: 'Active' | 'Invited';
  accountCreated: string;
  lastActive: string;
  location: string;
  purchasedPacks: PurchasedKnowledgePack[];
}

export interface Organization {
  id: string;
  name: string;
  industry: string;
  planName: string;
  employeesCount: string;
  country: string;
  createdAt: string;
  users: OrganizationUser[];
}
