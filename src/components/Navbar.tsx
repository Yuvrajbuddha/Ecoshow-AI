import React, { useEffect, useRef, useState } from 'react';
import { ActiveTab } from '../types';
import {
  BookOpen,
  Camera,
  ChevronDown,
  Leaf,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onStartScan: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenCommandPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onStartScan,
  theme,
  onToggleTheme,
  onOpenCommandPalette,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);

  const isExploreActive =
    activeTab === 'guide' ||
    activeTab === 'centers' ||
    activeTab === 'responsible-ai';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        exploreRef.current &&
        !exploreRef.current.contains(event.target as Node)
      ) {
        setExploreOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExploreOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNavigate = (tab: ActiveTab) => {
    if (tab === 'scan') {
      onStartScan();
    } else {
      setActiveTab(tab);
    }
    setExploreOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F0F0E7]/95 backdrop-blur-md border-b border-[#E5EBD8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between gap-6">
        {/* Left: Brand Wordmark */}
        <button
          id="nav-logo-btn"
          type="button"
          onClick={() => handleNavigate('home')}
          className="flex items-center gap-2.5 text-left shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B50] rounded-lg py-1"
        >
          <span className="w-8 h-8 rounded-lg bg-[#30483B] flex items-center justify-center text-[#E5EBD8]">
            <Leaf className="w-4 h-4" />
          </span>
          <span className="font-editorial font-semibold text-xl tracking-tight text-[#303832]">
            EcoSort <span className="text-[#526B50]">AI</span>
          </span>
        </button>

        {/* Center: Five Clean Editorial Navigation Items */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {[
            { id: 'nav-link-home', tab: 'home' as ActiveTab, label: 'Home' },
            { id: 'nav-link-scan', tab: 'scan' as ActiveTab, label: 'AI Scan' },
            {
              id: 'nav-link-history',
              tab: 'history' as ActiveTab,
              label: 'My Activity',
            },
            {
              id: 'nav-link-impact',
              tab: 'impact' as ActiveTab,
              label: 'Impact',
            },
          ].map((item) => {
            const isActive = activeTab === item.tab;
            return (
              <button
                key={item.tab}
                id={item.id}
                type="button"
                onClick={() => handleNavigate(item.tab)}
                className={`relative py-2 text-sm whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#30483B] font-semibold'
                    : 'text-[#777E79] hover:text-[#303832] font-medium'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#30483B] rounded-full"
                  />
                )}
              </button>
            );
          })}

          {/* Explore Dropdown */}
          <div ref={exploreRef} className="relative">
            <button
              id="nav-link-explore"
              type="button"
              onClick={() => setExploreOpen((open) => !open)}
              aria-expanded={exploreOpen}
              aria-haspopup="menu"
              className={`relative py-2 text-sm whitespace-nowrap shrink-0 transition-colors duration-150 inline-flex items-center gap-1.5 ${
                isExploreActive || exploreOpen
                  ? 'text-[#30483B] font-semibold'
                  : 'text-[#777E79] hover:text-[#303832] font-medium'
              }`}
            >
              <span>Explore</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  exploreOpen ? 'rotate-180' : ''
                }`}
              />
              {isExploreActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#30483B] rounded-full"
                />
              )}
            </button>

            {exploreOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-3 w-64 rounded-xl bg-white border border-[#E5EBD8] shadow-lg p-2 z-50 dark-panel"
              >
                <button
                  id="nav-dropdown-guide"
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavigate('guide')}
                  className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                    activeTab === 'guide'
                      ? 'bg-[#E5EBD8] text-[#30483B]'
                      : 'text-[#303832] hover:bg-[#F0F0E7]'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-[#526B50] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold leading-tight">
                      Waste Guide
                    </div>
                    <div className="text-xs text-[#777E79] mt-0.5">
                      Material rules &amp; recycling codes
                    </div>
                  </div>
                </button>

                <button
                  id="nav-dropdown-centers"
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavigate('centers')}
                  className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                    activeTab === 'centers'
                      ? 'bg-[#E5EBD8] text-[#30483B]'
                      : 'text-[#303832] hover:bg-[#F0F0E7]'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-[#526B50] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold leading-tight">
                      Disposal Center
                    </div>
                    <div className="text-xs text-[#777E79] mt-0.5">
                      Verified local drop-off points
                    </div>
                  </div>
                </button>

                <div className="my-2 border-t border-[#E5EBD8]" />

                <div className="px-3 py-1 text-[11px] font-medium text-[#777E79]">
                  Advanced Tools
                </div>

                <button
                  id="nav-dropdown-audit"
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavigate('responsible-ai')}
                  className={`w-full flex items-start gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    activeTab === 'responsible-ai'
                      ? 'bg-[#E5EBD8] text-[#30483B]'
                      : 'text-[#303832] hover:bg-[#F0F0E7]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-[#526B50] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-medium leading-tight">
                      Audit &amp; Responsible AI
                    </div>
                    <div className="text-xs text-[#777E79] mt-0.5">
                      Transparency &amp; safety governance
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Right: Search Icon, Compact Ask AI, Theme Toggle, Start Scan CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            id="nav-search-btn"
            type="button"
            onClick={onOpenCommandPalette}
            className="w-9 h-9 rounded-lg text-[#777E79] hover:text-[#30483B] hover:bg-[#E5EBD8]/70 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B50]"
            aria-label="Search EcoSort AI"
            title="Search (⌘K)"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            id="nav-ask-ai-btn"
            type="button"
            onClick={() => handleNavigate('chat')}
            className={`h-9 px-3 rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border ${
              activeTab === 'chat'
                ? 'bg-[#E5EBD8] text-[#30483B] border-[#91A779]'
                : 'bg-white hover:bg-[#E5EBD8]/60 text-[#303832] border-[#E5EBD8]'
            }`}
            aria-label="Ask AI Assistant"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#526B50]" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="hidden sm:flex w-9 h-9 rounded-lg text-[#777E79] hover:text-[#30483B] hover:bg-[#E5EBD8]/70 items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B50]"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </button>

          <button
            id="nav-start-scan-btn"
            type="button"
            onClick={() => handleNavigate('scan')}
            className="hidden sm:inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#30483B] hover:bg-[#526B50] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#30483B] focus-visible:ring-offset-2"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Start Scan</span>
          </button>

          {/* Compact Mobile Menu Toggle */}
          <button
            id="mobile-hamburger-btn"
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="lg:hidden w-9 h-9 rounded-lg text-[#303832] hover:text-[#30483B] hover:bg-[#E5EBD8]/70 flex items-center justify-center transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Compact Mobile & Tablet Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5EBD8] bg-white px-4 py-4 space-y-1.5 shadow-lg">
          {[
            { tab: 'home' as ActiveTab, label: 'Home' },
            { tab: 'scan' as ActiveTab, label: 'AI Scan' },
            { tab: 'history' as ActiveTab, label: 'My Activity' },
            { tab: 'impact' as ActiveTab, label: 'Impact' },
          ].map((item) => (
            <button
              key={item.tab}
              type="button"
              onClick={() => handleNavigate(item.tab)}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.tab
                  ? 'bg-[#E5EBD8] text-[#30483B] font-semibold'
                  : 'text-[#303832] hover:bg-[#F0F0E7]'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="pt-2 mt-2 border-t border-[#E5EBD8] space-y-1">
            <div className="px-3.5 py-1 text-xs font-medium text-[#777E79]">
              Explore
            </div>
            <button
              type="button"
              onClick={() => handleNavigate('guide')}
              className={`w-full text-left px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors ${
                activeTab === 'guide'
                  ? 'bg-[#E5EBD8] text-[#30483B] font-semibold'
                  : 'text-[#303832] hover:bg-[#F0F0E7]'
              }`}
            >
              <BookOpen className="w-4 h-4 text-[#526B50]" />
              <span>Waste Guide</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('centers')}
              className={`w-full text-left px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors ${
                activeTab === 'centers'
                  ? 'bg-[#E5EBD8] text-[#30483B] font-semibold'
                  : 'text-[#303832] hover:bg-[#F0F0E7]'
              }`}
            >
              <MapPin className="w-4 h-4 text-[#526B50]" />
              <span>Disposal Center</span>
            </button>
          </div>

          <div className="pt-3 mt-2 border-t border-[#E5EBD8] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNavigate('responsible-ai')}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
                activeTab === 'responsible-ai'
                  ? 'bg-[#E5EBD8] text-[#30483B] font-semibold'
                  : 'text-[#777E79] hover:text-[#303832] hover:bg-[#F0F0E7]'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-[#526B50]" />
              <span>Advanced Tools: Audit</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onToggleTheme();
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2 rounded-lg text-xs font-medium text-[#777E79] hover:text-[#303832] hover:bg-[#F0F0E7] inline-flex items-center gap-1.5"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
