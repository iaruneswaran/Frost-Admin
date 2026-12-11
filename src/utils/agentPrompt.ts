import type { AgentInstructionsConfig, InstructionSection } from '../types';

/** The editable instruction fields shown in the agent builder. */
export interface InstructionFields {
  role: string;
  agentInstructions: string;
  limitations: string;
}

const toList = (items?: string[]) =>
  (items ?? [])
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => `- ${item}`)
    .join('\n');

const LIMITATION_HEADINGS = /^(rules?|limitations?|restrictions?|limitations and restrictions|guardrails)$/i;
const ROLE_HEADINGS = /^(role|persona)$/i;
const SKIPPED_HEADINGS = /^(description)$/i;

/** Split a markdown prompt into `# Heading` sections (text before any heading is untitled). */
function splitSections(prompt: string): Array<{ heading: string; body: string }> {
  const sections: Array<{ heading: string; body: string[] }> = [
    { heading: '', body: [] },
  ];
  for (const line of prompt.split('\n')) {
    const match = line.match(/^#{1,3}\s+(.+?)\s*$/);
    if (match) sections.push({ heading: match[1], body: [] });
    else sections[sections.length - 1].body.push(line);
  }
  return sections
    .map((s) => ({ heading: s.heading, body: s.body.join('\n').trim() }))
    .filter((s) => s.heading || s.body);
}

/** Read the builder fields from any stored instruction format (new, markdown, or legacy). */
export function toInstructionFields(
  instructions?: AgentInstructionsConfig,
): InstructionFields {
  if (!instructions) return { role: '', agentInstructions: '', limitations: '' };

  if (
    instructions.agentInstructions !== undefined ||
    instructions.limitations !== undefined
  ) {
    return {
      role: instructions.role ?? '',
      agentInstructions: instructions.agentInstructions ?? '',
      limitations: instructions.limitations ?? '',
    };
  }

  if (instructions.systemPrompt !== undefined) {
    let role = '';
    const main: string[] = [];
    const limits: string[] = [];
    for (const { heading, body } of splitSections(instructions.systemPrompt)) {
      if (ROLE_HEADINGS.test(heading)) role = body;
      else if (LIMITATION_HEADINGS.test(heading)) limits.push(body);
      else if (SKIPPED_HEADINGS.test(heading)) continue;
      else if (heading && !/^(instructions|agent instructions)$/i.test(heading))
        main.push(`${heading}:\n${body}`);
      else main.push(body);
    }
    return {
      role,
      agentInstructions: main.filter(Boolean).join('\n\n'),
      limitations: limits.filter(Boolean).join('\n'),
    };
  }

  const main: string[] = [];
  if (instructions.goal?.trim()) main.push(`Goal:\n${instructions.goal.trim()}`);
  const responsibilities = toList(instructions.responsibilities);
  if (responsibilities) main.push(`Responsibilities:\n${responsibilities}`);
  return {
    role: instructions.role?.trim() ?? '',
    agentInstructions: main.join('\n\n'),
    limitations: toList(instructions.rules),
  };
}

/** Compose the markdown system prompt the agent runs with. */
export function composeSystemPrompt(
  description: string,
  fields: InstructionFields,
  extraSections: InstructionSection[] = [],
): string {
  const parts: Array<[string, string]> = [
    ['Description', description],
    ['Role', fields.role],
    ['Instructions', fields.agentInstructions],
    ['Limitations and restrictions', fields.limitations],
    ...extraSections.map(
      (section): [string, string] => [section.title || 'Notes', section.content],
    ),
  ];
  return parts
    .filter(([, body]) => body.trim())
    .map(([heading, body]) => `# ${heading}\n${body.trim()}`)
    .join('\n\n');
}
