import {
  Briefcase,
  Cloud,
  Database,
  FileText,
  HardDrive,
  Mail,
  MessageSquare,
  Plug,
  Search,
  Terminal,
} from 'lucide-react';

interface McpToolIconProps {
  toolId: string;
  category?: string;
}

export function McpToolIcon({ toolId, category }: McpToolIconProps) {
  switch (toolId) {
    case 'google-search':
      return <Search size={16} strokeWidth={1.75} />;
    case 'weather-api':
      return <Cloud size={16} strokeWidth={1.75} />;
    case 'slack':
      return <MessageSquare size={16} strokeWidth={1.75} />;
    case 'email':
      return <Mail size={16} strokeWidth={1.75} />;
    case 'github':
      return <Terminal size={16} strokeWidth={1.75} />;
    case 'postgres-warehouse':
      return <Database size={16} strokeWidth={1.75} />;
    case 'notion-workspace':
      return <FileText size={16} strokeWidth={1.75} />;
    case 'google-drive-mcp':
      return <HardDrive size={16} strokeWidth={1.75} />;
    case 'salesforce-crm':
      return <Briefcase size={16} strokeWidth={1.75} />;
    default:
      if (category === 'Search & Research') {
        return <Search size={16} strokeWidth={1.75} />;
      }
      if (category === 'Communication & Alerts') {
        return <MessageSquare size={16} strokeWidth={1.75} />;
      }
      if (category === 'Knowledge & Data') {
        return <Database size={16} strokeWidth={1.75} />;
      }
      if (category === 'Engineering & DevOps') {
        return <Terminal size={16} strokeWidth={1.75} />;
      }
      return <Plug size={16} strokeWidth={1.75} />;
  }
}
