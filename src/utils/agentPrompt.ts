import type { AgentInstructionsConfig } from '../types';

/** Build the editable markdown prompt, folding in legacy structured fields. */
export function toSystemPrompt(instructions?: AgentInstructionsConfig): string {
  if (!instructions) return '';
  if (instructions.systemPrompt !== undefined) return instructions.systemPrompt;

  const sections: string[] = [];
  if (instructions.role?.trim()) sections.push(`# Role\n${instructions.role.trim()}`);
  if (instructions.goal?.trim()) sections.push(`# Goal\n${instructions.goal.trim()}`);
  const toList = (items?: string[]) =>
    (items ?? [])
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => `- ${item}`)
      .join('\n');
  const responsibilities = toList(instructions.responsibilities);
  if (responsibilities) sections.push(`# Responsibilities\n${responsibilities}`);
  const rules = toList(instructions.rules);
  if (rules) sections.push(`# Rules\n${rules}`);
  return sections.join('\n\n');
}

