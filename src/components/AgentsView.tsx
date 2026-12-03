import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import { FileText, Plus, Upload, X } from 'lucide-react';
import type { Agent } from '../types';
import { SearchInput } from './SearchInput';
import { SlideDrawer } from './SlideDrawer';

interface AgentsViewProps {
  agents: Agent[];
  onCreateAgent: (agent: Omit<Agent, 'id'>) => void;
}

function formatFileSize(bytes?: number): string {
  if (bytes === undefined) return '';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function AgentsView({ agents, onCreateAgent }: AgentsViewProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [mdFileName, setMdFileName] = useState<string | undefined>(undefined);
  const [mdFileSize, setMdFileSize] = useState<number | undefined>(undefined);
  const [mdContent, setMdContent] = useState<string | undefined>(undefined);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const resetForm = () => {
    setName('');
    setDescription('');
    setMdFileName(undefined);
    setMdFileSize(undefined);
    setMdContent(undefined);
    setIsDragging(false);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openDrawer = () => {
    resetForm();
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setError('');
  };

  const processMarkdownFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.md')) {
      setError('Please attach a valid .md file.');
      return;
    }

    setError('');
    setMdFileName(file.name);
    setMdFileSize(file.size);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMdContent(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processMarkdownFile(file);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      processMarkdownFile(file);
    }
  };

  const removeFile = () => {
    setMdFileName(undefined);
    setMdFileSize(undefined);
    setMdContent(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setError('Please enter an agent name.');
      return;
    }

    if (!trimmedDescription) {
      setError('Please enter an agent description.');
      return;
    }

    onCreateAgent({
      name: trimmedName,
      description: trimmedDescription,
      mdFileName,
      mdFileSize,
      mdContent,
    });

    closeDrawer();
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleAgents = normalizedQuery
    ? agents.filter((agent) =>
        [agent.name, agent.description, agent.mdFileName ?? ''].some((field) =>
          field.toLowerCase().includes(normalizedQuery),
        ),
      )
    : agents;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Agents</h1>
          <p className="page-subtitle">
            Manage available agents and their descriptions.
          </p>
        </div>

        <div className="page-header-actions">
          <div className="header-search">
            <SearchInput
              id="agents-search"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search agents by name, description, or file..."
            />
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={openDrawer}
          >
            <Plus size={15} strokeWidth={2} />
            Create Agent
          </button>
        </div>
      </div>

      <div className="list-card">
        {visibleAgents.length === 0 ? (
          <div className="empty-state">
            {agents.length === 0
              ? 'No agents created yet.'
              : 'No matching agents found.'}
          </div>
        ) : (
          visibleAgents.map((agent) => (
            <div key={agent.id} className="agent-row">
              <div className="agent-info">
                <h2 className="agent-name">{agent.name}</h2>
                <p className="agent-description">{agent.description}</p>
              </div>
              {agent.mdFileName && (
                <div className="agent-file-chip" title={agent.mdFileName}>
                  <FileText size={13} strokeWidth={1.75} />
                  <span>{agent.mdFileName}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <SlideDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        side="right"
        title="Create Agent"
        subtitle="Provide a name, description, and attach a Markdown (.md) file."
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeDrawer}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-agent-form"
              className="btn btn-primary"
            >
              Create Agent
            </button>
          </>
        }
      >
        <form
          id="create-agent-form"
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
        >
          <div className="form-field">
            <label className="form-label" htmlFor="agent-name">
              Agent Name
            </label>
            <input
              id="agent-name"
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Market Entry Analyst"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="agent-description">
              Description
            </label>
            <textarea
              id="agent-description"
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this agent handles."
            />
          </div>

          <div className="form-field">
            <label className="form-label">Attach .md File</label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,text/markdown"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />

            {!mdFileName ? (
              <div
                className={`upload-zone ${isDragging ? 'dragging' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <Upload size={18} strokeWidth={1.75} color="#71717a" />
                <p className="upload-zone-title">
                  Click to upload or drag and drop
                </p>
                <p className="upload-zone-subtitle">
                  Markdown files only (.md)
                </p>
              </div>
            ) : (
              <div className="uploaded-file-card">
                <div className="uploaded-file-meta">
                  <FileText size={16} strokeWidth={1.75} />
                  <div style={{ minWidth: 0 }}>
                    <div className="uploaded-file-name">{mdFileName}</div>
                    {mdFileSize !== undefined && (
                      <div className="uploaded-file-size">
                        {formatFileSize(mdFileSize)}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={removeFile}
                  aria-label="Remove attached file"
                  title="Remove file"
                >
                  <X size={14} strokeWidth={1.75} />
                </button>
              </div>
            )}
          </div>

          {error && <p className="form-error">{error}</p>}
        </form>
      </SlideDrawer>
    </section>
  );
}
