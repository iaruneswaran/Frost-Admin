import type {
  AgentKnowledgeSource,
  AgentSkill,
  AgentToolConfig,
  InstructionSection,
} from '../types';

export type BuilderStep = 'general' | 'instructions' | 'knowledge' | 'tools' | 'prompt';

/** Everything the test chat reads from the agent builder. */
export interface AgentDraft {
  name: string;
  description: string;
  category: string;
  role: string;
  agentInstructions: string;
  limitations: string;
  extraSections: InstructionSection[];
  skills: AgentSkill[];
  knowledgeSources: AgentKnowledgeSource[];
  enabledTools: AgentToolConfig[];
}
