import React, { useState } from 'react';
import { ActiveTab } from '../types';
import {
  BarChart3,
  BookOpen,
  Camera,
  Compass,
  History,
  Home,
  MapPin,
  MessageSquare,
  ShieldCheck,
  X,
} from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onStartScan: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  onStartScan,
}) => {
  const [exploreSheetOpen, setExploreSheetOpen] = useState(false);

  const isExploreActive =
    exploreSheetOpen ||
    activeTab === 'guide' ||
    activeTab === 'centers' ||
    activeTab === 'chat' ||
    activeTab === 'responsible-ai';

  const handleNavigate = (tab: ActiveTab) => {
    if (tab === 'scan') {
      onStartScan();
    } else {
      setActiveTab(tab);
    }
    setExploreSheetOpen(false);
  };

  return (
    <>
      {/* Explore Sheet Overlay */}
      {exploreSheetOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setExploreSheetOpen(false)}
            className="absolute inset-0 bg-[#303832]/40 backdrop-blur-xs"
          />
          <div className="absolute bottom-0 inset-x-0 bg-white rounded-t-2xl p-5 border-t border-[#E5EBD8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5EBD8]">
              <h3 className="font-semibold text-[#303832] text-sm">
                Explore &amp; Tools
              </h3>
              <button
                id="mobile-drawer-close"
                type="button"
                onClick={() => setExploreSheetOpen(false)}
                className="w-8 h-8 rounded-lg text-[#777E79] hover:text-[#303832] bg-[#F0F0E7] flex items-center justify-center"
                aria-label="Close explore menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <button
                id="mobile-drawer-guide"
                type="button"
                onClick={() => handleNavigate('guide')}
                className={`w-full p-3 rounded-xl border text-left transition-colors flex items-center gap-3 ${
                  activeTab === 'guide'
                    ? 'bg-[#E5EBD8] border-[#91A779]/60 text-[#30483B]'
                    : 'bg-[#F0F0E7] border-[#E5EBD8] text-[#303832]'
                }`}
              >
                <BookOpen className="w-4 h-4 text-[#526B50] shrink-0" />
                <div>
                  <div className="font-semibold text-sm">Waste Guide</div>
                  <div className="text-xs text-[#777E79]">
                    Material rules and recycling codes
                  </div>
                </div>
              </button>

              <button
                id="mobile-drawer-centers"
                type="button"
                onClick={() => handleNavigate('centers')}
                className={`w-full p-3 rounded-xl border text-left transition-colors flex items-center gap-3 ${
                  activeTab === 'centers'
                    ? 'bg-[#E5EBD8] border-[#91A779]/60 text-[#30483B]'
                    : 'bg-[#F0F0E7] border-[#E5EBD8] text-[#303832]'
                }`}
              >
                <MapPin className="w-4 h-4 text-[#526B50] shrink-0" />
                <div>
                  <div className="font-semibold text-sm">Disposal Center</div>
                  <div className="text-xs text-[#777E79]">
                    Find nearby verified drop-off points
                  </div>
                </div>
              </button>

              <button
                id="mobile-drawer-chat"
                type="button"
                onClick={() => handleNavigate('chat')}
                className={`w-full p-3 rounded-xl border text-left transition-colors flex items-center gap-3 ${
                  activeTab === 'chat'
                    ? 'bg-[#E5EBD8] border-[#91A779]/60 text-[#30483B]'
                    : 'bg-[#F0F0E7] border-[#E5EBD8] text-[#303832]'
                }`}
              >
                <MessageSquare className="w-4 h-4 text-[#526B50] shrink-0" />
                <div>
                  <div className="font-semibold text-sm">Ask AI Assistant</div>
                  <div className="text-xs text-[#777E79]">
                    Quick answers for disposal questions
                  </div>
                </div>
              </button>
            </div>

            <div className="pt-2 border-t border-[#E5EBD8]">
              <div className="text-[11px] font-medium text-[#777E79] mb-1.5 px-1">
                Advanced Tools
              </div>
              <button
                id="mobile-drawer-responsible-ai"
                type="button"
                onClick={() => handleNavigate('responsible-ai')}
                className={`w-full p-2.5 rounded-xl text-left transition-colors flex items-center gap-2.5 text-xs font-medium ${
                  activeTab === 'responsible-ai'
                    ? 'bg-[#E5EBD8] text-[#30483B] font-semibold'
                    : 'text-[#777E79] hover:text-[#303832] hover:bg-[#F0F0E7]'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-[#526B50] shrink-0" />
                <span>Audit &amp; Responsible AI</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact 5-Item Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5EBD8] px-2 py-1.5 lg:hidden"
      >
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          <button
            id="mobile-nav-home"
            type="button"
            onClick={() => handleNavigate('home')}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg transition-colors ${
              activeTab === 'home'
                ? 'text-[#30483B] font-semibold'
                : 'text-[#777E79]'
            }`}
          >
            <Home className="w-4 h-4" />
            <span className="text-[11px] leading-none">Home</span>
          </button>

          <button
            id="mobile-nav-activity"
            type="button"
            onClick={() => handleNavigate('history')}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg transition-colors ${
              activeTab === 'history'
                ? 'text-[#30483B] font-semibold'
                : 'text-[#777E79]'
            }`}
          >
            <History className="w-4 h-4" />
            <span className="text-[11px] leading-none">Activity</span>
          </button>

          <button
            id="mobile-nav-scan-cta"
            type="button"
            onClick={() => handleNavigate('scan')}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-colors ${
              activeTab === 'scan'
                ? 'bg-[#30483B] text-white font-semibold'
                : 'bg-[#E5EBD8] text-[#30483B] font-semibold'
            }`}
            aria-label="AI Scan"
          >
            <Camera className="w-4 h-4" />
            <span className="text-[11px] leading-none">AI Scan</span>
          </button>

          <button
            id="mobile-nav-impact"
            type="button"
            onClick={() => handleNavigate('impact')}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg transition-colors ${
              activeTab === 'impact'
                ? 'text-[#30483B] font-semibold'
                : 'text-[#777E79]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span className="text-[11px] leading-none">Impact</span>
          </button>

          <button
            id="mobile-nav-explore"
            type="button"
            onClick={() => setExploreSheetOpen(true)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg transition-colors ${
              isExploreActive
                ? 'text-[#30483B] font-semibold'
                : 'text-[#777E79]'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span className="text-[11px] leading-none">Explore</span>
          </button>
        </div>
      </nav>
    </>
  );
};
