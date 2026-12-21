import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Camera,
  Command,
  History,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ActiveTab } from '../types';
import { EcoSortLogo } from './EcoSortLogo';

interface CommandPaletteProps {
  open: boolean;
  activeTab: ActiveTab;
  onClose: () => void;
  onNavigate: (tab: ActiveTab) => void;
}

const commands: Array<{ tab: ActiveTab; label: string; description: string; icon: React.ReactNode; keywords: string }> = [
  { tab: 'scan', label: 'AI Scan', description: 'Upload or capture waste to identify disposal rules', icon: <Camera className="w-4 h-4" />, keywords: 'camera image classify upload scan' },
  { tab: 'history', label: 'My Activity', description: 'View recent scans, history, and visual gallery', icon: <History className="w-4 h-4" />, keywords: 'history gallery recent scans log' },
  { tab: 'impact', label: 'Impact', description: 'Review waste statistics and environmental progress', icon: <BarChart3 className="w-4 h-4" />, keywords: 'analytics carbon points stats impact' },
  { tab: 'guide', label: 'Waste Guide', description: 'Learn material-specific recycling rules', icon: <BookOpen className="w-4 h-4" />, keywords: 'education materials recycle guide explore' },
  { tab: 'centers', label: 'Disposal Center', description: 'Find nearby verified drop-off locations', icon: <MapPin className="w-4 h-4" />, keywords: 'map recycling location center drop-off explore' },
  { tab: 'chat', label: 'Ask AI', description: 'Get source-backed disposal guidance', icon: <MessageSquare className="w-4 h-4" />, keywords: 'assistant question help chat' },
  { tab: 'responsible-ai', label: 'Audit & Responsible AI', description: 'Advanced tools for transparency and safety', icon: <ShieldCheck className="w-4 h-4" />, keywords: 'audit privacy safety ethics advanced' },
  { tab: 'home', label: 'Home', description: 'Return to the EcoSort overview', icon: <EcoSortLogo variant="transparent" alt="" className="w-5 h-5" />, keywords: 'landing overview home' },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  activeTab,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredCommands = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return commands;
    return commands.filter((command) =>
      `${command.label} ${command.description} ${command.keywords}`.toLowerCase().includes(normalizedQuery)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIndex(0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelectedIndex((index) => Math.min(index + 1, Math.max(filteredCommands.length - 1, 0)));
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelectedIndex((index) => Math.max(index - 1, 0));
      }
      if (event.key === 'Enter' && filteredCommands[selectedIndex]) {
        event.preventDefault();
        onNavigate(filteredCommands[selectedIndex].tab);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredCommands, onClose, onNavigate, open, selectedIndex]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-[#303832]/50 p-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="EcoSort command palette"
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E5EBD8] bg-white shadow-2xl dark-panel"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#E5EBD8] px-4">
          <Search className="w-5 h-5 text-[#526B50]" />
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search pages, actions, and guidance..."
            className="h-14 min-w-0 flex-1 bg-transparent text-sm text-[#303832] outline-none placeholder:text-[#777E79]"
          />
          <kbd className="hidden rounded-md border border-[#E5EBD8] bg-[#F0F0E7] px-2 py-1 text-[10px] font-bold text-[#777E79] sm:inline-flex">ESC</kbd>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-[#777E79] hover:bg-[#F0F0E7] hover:text-[#303832]" aria-label="Close command palette">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
          {filteredCommands.length ? filteredCommands.map((command, index) => (
            <button
              type="button"
              key={command.tab}
              onMouseEnter={() => setSelectedIndex(index)}
              onClick={() => {
                onNavigate(command.tab);
                onClose();
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                selectedIndex === index ? 'bg-[#E5EBD8] text-[#30483B]' : 'text-[#303832] hover:bg-[#F0F0E7]'
              }`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${selectedIndex === index ? 'bg-[#30483B] text-white' : 'bg-[#F0F0E7] text-[#526B50]'}`}>
                {command.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{command.label}</span>
                <span className="block truncate text-xs text-[#777E79]">{command.description}</span>
              </span>
              {activeTab === command.tab && <span className="text-[10px] font-bold uppercase tracking-wider text-[#526B50]">Open</span>}
            </button>
          )) : (
            <div className="px-4 py-10 text-center">
              <Command className="mx-auto mb-2 h-5 w-5 text-[#91A779]" />
              <p className="text-sm font-semibold text-[#303832]">No matching actions</p>
              <p className="mt-1 text-xs text-[#777E79]">Try “scan”, “impact”, or “recycling”.</p>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4 border-t border-[#E5EBD8] px-4 py-3 text-[10px] font-semibold text-[#777E79]">
          <span><kbd className="mr-1 rounded border border-[#E5EBD8] bg-[#F0F0E7] px-1">↑↓</kbd> Navigate</span>
          <span><kbd className="mr-1 rounded border border-[#E5EBD8] bg-[#F0F0E7] px-1">↵</kbd> Open</span>
          <span className="ml-auto">EcoSort command center</span>
        </div>
      </div>
    </div>
  );
};
