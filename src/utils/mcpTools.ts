import { INITIAL_MCP_TOOLS } from '../data/initialData';
import type { AgentToolConfig, McpToolConfig } from '../types';

const MCP_SUBTOOLS_BY_ID: Record<string, string[]> = {
  'google-search': [
    'Brave Search',
    'Tavily',
    'Google Search',
    'Perplexity',
    'Exa',
    'Wikipedia',
    'ArXiv',
    'Semantic Scholar',
    'Reddit',
  ],
  'weather-api': [
    'OpenWeatherMap',
    'AccuWeather',
    'Tomorrow.io',
    'NOAA Alerts',
    'MetOffice',
    'Route Forecast',
  ],
  slack: [
    'Post Message',
    'List Channels',
    'Read Thread',
    'Search Messages',
    'Upload Snippet',
    'User Lookup',
  ],
  email: [
    'Draft Email',
    'Send Digest',
    'Read Inbox',
    'Search Threads',
    'Manage Labels',
  ],
  github: [
    'Get File',
    'Search Issues',
    'List Releases',
    'Pull Requests',
    'Code Search',
    'Commit History',
  ],
  'postgres-warehouse': [
    'Query Readonly',
    'Describe Schema',
    'List Tables',
    'Explain Plan',
    'Export CSV',
  ],
  'notion-workspace': [
    'Search Pages',
    'Read Database',
    'Append Notes',
    'Create Page',
    'List Comments',
  ],
  'google-drive-mcp': [
    'Search Files',
    'Read Doc',
    'List Folders',
    'Export Sheet',
    'Share Permissions',
  ],
  'salesforce-crm': [
    'Get Account',
    'Query Pipeline',
    'Log Activity',
    'Update Opportunity',
    'Search Contacts',
  ],
};

export function getSubtoolsForMcpTool(tool: {
  id: string;
  capabilities?: string[];
}): string[] {
  if (MCP_SUBTOOLS_BY_ID[tool.id]) {
    return MCP_SUBTOOLS_BY_ID[tool.id];
  }
  if (tool.capabilities && tool.capabilities.length > 0) {
    return tool.capabilities;
  }
  return ['Default Action'];
}

export interface MergedAgentTool extends AgentToolConfig {
  category: string;
  connected: boolean;
}

export function mergeAgentTools(
  existing?: AgentToolConfig[],
  catalog: McpToolConfig[] = INITIAL_MCP_TOOLS,
): MergedAgentTool[] {
  const byId = new Map((existing ?? []).map((t) => [t.id, t]));
  const seenIds = new Set<string>();

  const merged: MergedAgentTool[] = catalog.map((mcpTool) => {
    seenIds.add(mcpTool.id);
    const saved = byId.get(mcpTool.id);
    const catalogEndpoint =
      mcpTool.transport === 'stdio'
        ? [mcpTool.command, mcpTool.args].filter(Boolean).join(' ')
        : mcpTool.serverUrl;

    return {
      id: mcpTool.id,
      name: mcpTool.name,
      category: mcpTool.category,
      description: mcpTool.description,
      transport: mcpTool.transport,
      capabilities: mcpTool.capabilities,
      connected: mcpTool.connected,
      enabled: saved?.enabled ?? false,
      endpoint: saved?.endpoint || catalogEndpoint || undefined,
      scope: saved?.scope || mcpTool.scope,
      rateLimit: saved?.rateLimit || mcpTool.rateLimit,
      selectedSubtools: saved?.selectedSubtools,
    };
  });

  // Preserve any custom agent tools not present in catalog
  for (const extra of existing ?? []) {
    if (!seenIds.has(extra.id)) {
      merged.push({
        ...extra,
        category: extra.category ?? 'Custom MCP',
        connected: true,
      });
    }
  }

  return merged;
}

export function groupToolsByCategory(
  tools: MergedAgentTool[],
): Array<{ category: string; tools: MergedAgentTool[] }> {
  const map = new Map<string, MergedAgentTool[]>();
  for (const tool of tools) {
    const cat = tool.category || 'General';
    const list = map.get(cat) ?? [];
    list.push(tool);
    map.set(cat, list);
  }
  return Array.from(map.entries()).map(([category, groupTools]) => ({
    category,
    tools: groupTools,
  }));
}
