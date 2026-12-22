import React, { useEffect, useRef, useState } from 'react';
import { ActiveTab } from '../types';
import { EcoSortLogo } from './EcoSortLogo';
import {
  BookOpen,
  Camera,
  ChevronDown,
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
  const [isScrolled, setIsScrolled] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);

  const isHomeTransparent = activeTab === 'home' && !isScrolled && !mobileMenuOpen;

  const isExploreActive =
    activeTab === 'guide' ||
    activeTab === 'centers' ||
    activeTab === 'chat' ||
    activeTab === 'responsible-ai';

  useEffect(() => {
    const updateScrollState = () => {
      setIsScrolled(window.scrollY > 36);
    };
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, [activeTab]);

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
    <header
      className={`${
        activeTab === 'home' ? 'fixed top-0 inset-x-0' : 'sticky top-0'
      } z-40 w-full transition-colors duration-200 ${
        isHomeTransparent
          ? 'bg-transparent border-b border-transparent'
          : 'bg-[#F4F3EA]/92 dark:bg-[#1D241F]/92 backdrop-blur-md border-b border-[#26382B]/[0.08] dark:border-white/[0.08]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 h-16 lg:h-[78px] flex items-center justify-between gap-8">
        {/* Zone 1: Icon-Only Transparent Botanical Brand Mark */}
        <button
          id="nav-logo-btn"
          type="button"
          onClick={() => handleNavigate('home')}
          aria-label="EcoSort AI Home"
          title="EcoSort AI"
          className="inline-flex items-center justify-center shrink-0 rounded-lg transition-transform duration-150 hover:scale-[1.05] active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B634B] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        >
          <EcoSortLogo
            alt=""
            className="w-10 h-10 sm:w-11 sm:h-11 lg:w-[46px] lg:h-[46px] ecosort-logo-rotate"
          />
        </button>

        {/* Zone 2: Clean, Generously Spaced Editorial Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-9"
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
                className={`relative py-2 text-[0.9rem] whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#1E3124] dark:text-[#F4F3EA] font-semibold'
                    : isHomeTransparent
                    ? 'text-[#2B3E31] dark:text-[#E2E8D6] hover:text-[#1E3124] dark:hover:text-white font-medium'
                    : 'text-[#4E5B51] dark:text-[#B9C4B6] hover:text-[#26382B] dark:hover:text-[#F4F3EA] font-medium'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#2D4534] dark:bg-[#899B76] rounded-full"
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
              className={`relative py-2 text-[0.9rem] whitespace-nowrap shrink-0 transition-colors duration-150 inline-flex items-center gap-1.5 ${
                isExploreActive || exploreOpen
                  ? 'text-[#1E3124] dark:text-[#F4F3EA] font-semibold'
                  : isHomeTransparent
                  ? 'text-[#2B3E31] dark:text-[#E2E8D6] hover:text-[#1E3124] dark:hover:text-white font-medium'
                  : 'text-[#4E5B51] dark:text-[#B9C4B6] hover:text-[#26382B] dark:hover:text-[#F4F3EA] font-medium'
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
                  className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#2D4534] dark:bg-[#899B76] rounded-full"
                />
              )}
            </button>

            {exploreOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-3 w-68 rounded-xl bg-white dark:bg-[#252E28] border border-[#DDE4CF] dark:border-[#899B76]/25 shadow-lg p-2 z-50 dark-panel"
              >
                <button
                  id="nav-dropdown-guide"
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavigate('guide')}
                  className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                    activeTab === 'guide'
                      ? 'bg-[#E2E8D6] dark:bg-[#2E3E33] text-[#26382B] dark:text-[#F4F3EA]'
                      : 'text-[#26382B] dark:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137]'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-[#4B634B] dark:text-[#899B76] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold leading-tight">
                      Waste Guide
                    </div>
                    <div className="text-xs text-[#4E5B51] dark:text-[#B9C4B6] mt-0.5">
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
                      ? 'bg-[#E2E8D6] dark:bg-[#2E3E33] text-[#26382B] dark:text-[#F4F3EA]'
                      : 'text-[#26382B] dark:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137]'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-[#4B634B] dark:text-[#899B76] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold leading-tight">
                      Disposal Center
                    </div>
                    <div className="text-xs text-[#4E5B51] dark:text-[#B9C4B6] mt-0.5">
                      Verified local drop-off points
                    </div>
                  </div>
                </button>

                <button
                  id="nav-ask-ai-btn"
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavigate('chat')}
                  className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                    activeTab === 'chat'
                      ? 'bg-[#E2E8D6] dark:bg-[#2E3E33] text-[#26382B] dark:text-[#F4F3EA]'
                      : 'text-[#26382B] dark:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137]'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 text-[#4B634B] dark:text-[#899B76] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold leading-tight">
                      Ask EcoSort AI
                    </div>
                    <div className="text-xs text-[#4E5B51] dark:text-[#B9C4B6] mt-0.5">
                      Get disposal &amp; recycling answers
                    </div>
                  </div>
                </button>

                <div className="my-2 border-t border-[#DDE4CF] dark:border-[#899B76]/20" />

                <div className="px-3 py-1 text-[11px] font-medium text-[#4E5B51] dark:text-[#B9C4B6]">
                  Tools &amp; Preferences
                </div>

                <button
                  id="nav-dropdown-audit"
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavigate('responsible-ai')}
                  className={`w-full flex items-start gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    activeTab === 'responsible-ai'
                      ? 'bg-[#E2E8D6] dark:bg-[#2E3E33] text-[#26382B] dark:text-[#F4F3EA]'
                      : 'text-[#26382B] dark:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-[#4B634B] dark:text-[#899B76] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-medium leading-tight">
                      Audit &amp; Responsible AI
                    </div>
                    <div className="text-xs text-[#4E5B51] dark:text-[#B9C4B6] mt-0.5">
                      Transparency &amp; safety governance
                    </div>
                  </div>
                </button>

                <div className="mt-1.5 pt-1.5 border-t border-[#DDE4CF] dark:border-[#899B76]/20 flex items-center justify-between gap-2 px-1">
                  <button
                    id="nav-search-btn"
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setExploreOpen(false);
                      onOpenCommandPalette();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#4E5B51] dark:text-[#C7CFC2] hover:text-[#26382B] dark:hover:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137] transition-colors whitespace-nowrap"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Search (⌘K)</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onToggleTheme();
                      setExploreOpen(false);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#4E5B51] dark:text-[#C7CFC2] hover:text-[#26382B] dark:hover:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137] transition-colors whitespace-nowrap"
                  >
                    {theme === 'light' ? (
                      <>
                        <Moon className="w-3.5 h-3.5" />
                        <span>Dark Mode</span>
                      </>
                    ) : (
                      <>
                        <Sun className="w-3.5 h-3.5" />
                        <span>Light Mode</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Single Clear Primary Action Button (+ Compact Mobile Menu Trigger) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            id="nav-start-scan-btn"
            type="button"
            onClick={() => handleNavigate('scan')}
            className="hidden lg:inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#2D4534] hover:bg-[#3F5B44] text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D4534] focus-visible:ring-offset-2"
          >
            <Camera className="w-4 h-4" />
            <span>Start Waste Scan</span>
          </button>

          {/* Compact Mobile Menu Toggle */}
          <button
            id="mobile-hamburger-btn"
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="lg:hidden w-10 h-10 rounded-lg text-[#26382B] dark:text-[#F4F3EA] hover:bg-[#E2E8D6]/70 dark:hover:bg-white/10 flex items-center justify-center transition-colors"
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
        <div className="lg:hidden border-t border-[#DDE4CF] dark:border-[#899B76]/25 bg-white dark:bg-[#252E28] px-4 py-4 space-y-1.5 shadow-lg">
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
                  ? 'bg-[#E2E8D6] dark:bg-[#2E3E33] text-[#26382B] dark:text-[#F4F3EA] font-semibold'
                  : 'text-[#26382B] dark:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137]'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="pt-2 mt-2 border-t border-[#DDE4CF] dark:border-[#899B76]/20 space-y-1">
            <div className="px-3.5 py-1 text-xs font-medium text-[#4E5B51] dark:text-[#B9C4B6]">
              Explore
            </div>
            <button
              type="button"
              onClick={() => handleNavigate('guide')}
              className={`w-full text-left px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors ${
                activeTab === 'guide'
                  ? 'bg-[#E2E8D6] dark:bg-[#2E3E33] text-[#26382B] dark:text-[#F4F3EA] font-semibold'
                  : 'text-[#26382B] dark:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137]'
              }`}
            >
              <BookOpen className="w-4 h-4 text-[#4B634B] dark:text-[#899B76]" />
              <span>Waste Guide</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('centers')}
              className={`w-full text-left px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors ${
                activeTab === 'centers'
                  ? 'bg-[#E2E8D6] dark:bg-[#2E3E33] text-[#26382B] dark:text-[#F4F3EA] font-semibold'
                  : 'text-[#26382B] dark:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137]'
              }`}
            >
              <MapPin className="w-4 h-4 text-[#4B634B] dark:text-[#899B76]" />
              <span>Disposal Center</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('chat')}
              className={`w-full text-left px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors ${
                activeTab === 'chat'
                  ? 'bg-[#E2E8D6] dark:bg-[#2E3E33] text-[#26382B] dark:text-[#F4F3EA] font-semibold'
                  : 'text-[#26382B] dark:text-[#F4F3EA] hover:bg-[#F4F3EA] dark:hover:bg-[#314137]'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-[#4B634B] dark:text-[#899B76]" />
              <span>Ask EcoSort AI</span>
            </button>
          </div>

          <div className="pt-3 mt-2 border-t border-[#DDE4CF] dark:border-[#899B76]/20 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNavigate('responsible-ai')}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
                activeTab === 'responsible-ai'
                  ? 'bg-[#E2E8D6] dark:bg-[#2E3E33] text-[#26382B] dark:text-[#F4F3EA] font-semibold'
                  : 'text-[#4E5B51] dark:text-[#C7CFC2] hover:text-[#26382B] hover:bg-[#F4F3EA] dark:hover:bg-[#314137]'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-[#4B634B] dark:text-[#899B76]" />
              <span>Audit &amp; Responsible AI</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCommandPalette();
                }}
                className="px-3 py-2 rounded-lg text-xs font-medium text-[#4E5B51] dark:text-[#C7CFC2] hover:text-[#26382B] hover:bg-[#F4F3EA] dark:hover:bg-[#314137] inline-flex items-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleTheme();
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2 rounded-lg text-xs font-medium text-[#4E5B51] dark:text-[#C7CFC2] hover:text-[#26382B] hover:bg-[#F4F3EA] dark:hover:bg-[#314137] inline-flex items-center gap-1.5"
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
        </div>
      )}
    </header>
  );
};
