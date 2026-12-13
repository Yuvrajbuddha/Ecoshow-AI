import React, { useState } from 'react';
import { ActiveTab } from '../types';
import {
  Home,
  Camera,
  MessageSquare,
  BarChart3,
  MoreHorizontal,
  MapPin,
  BookOpen,
  ShieldCheck,
  X,
  Layers,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);

  return (
    <>
      {/* More Drawer Overlay & Sheet */}
      <AnimatePresence>
        {moreDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-[#303832]/45 backdrop-blur-xs lg:hidden"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 inset-x-0 z-50 bg-white rounded-t-3xl p-6 border-t border-[#E5EBD8] shadow-2xl lg:hidden max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#E5EBD8]">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🌿</span>
                  <h3 className="font-bold text-[#303832] text-base">EcoSort AI Tools</h3>
                </div>
                <button
                  id="mobile-drawer-close"
                  onClick={() => setMoreDrawerOpen(false)}
                  className="p-1.5 rounded-full text-[#777E79] hover:text-[#303832] bg-[#F0F0E7]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 py-4">
                <button
                  id="mobile-drawer-history"
                  onClick={() => {
                    setActiveTab('history');
                    setMoreDrawerOpen(false);
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-2 ${
                    activeTab === 'history'
                      ? 'bg-[#E5EBD8] border-[#91A779] text-[#30483B]'
                      : 'bg-[#F0F0E7] border-[#E5EBD8] text-[#303832] hover:bg-[#E5EBD8]/60'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-[#30483B] text-[#E5EBD8] flex items-center justify-center">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">History Gallery</div>
                    <div className="text-xs text-[#777E79]">Visual scan archive</div>
                  </div>
                </button>

                <button
                  id="mobile-drawer-centers"
                  onClick={() => {
                    setActiveTab('centers');
                    setMoreDrawerOpen(false);
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-2 ${
                    activeTab === 'centers'
                      ? 'bg-[#E5EBD8] border-[#91A779] text-[#30483B]'
                      : 'bg-[#F0F0E7] border-[#E5EBD8] text-[#303832] hover:bg-[#E5EBD8]/60'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-[#526B50] text-white flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">Disposal Centers</div>
                    <div className="text-xs text-[#777E79]">Find nearby drop-offs</div>
                  </div>
                </button>

                <button
                  id="mobile-drawer-guide"
                  onClick={() => {
                    setActiveTab('guide');
                    setMoreDrawerOpen(false);
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-2 ${
                    activeTab === 'guide'
                      ? 'bg-[#E5EBD8] border-[#91A779] text-[#30483B]'
                      : 'bg-[#F0F0E7] border-[#E5EBD8] text-[#303832] hover:bg-[#E5EBD8]/60'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-[#91A779] text-[#303832] flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">Waste Guide</div>
                    <div className="text-xs text-[#777E79]">Recycling rules & codes</div>
                  </div>
                </button>

                <button
                  id="mobile-drawer-responsible-ai"
                  onClick={() => {
                    setActiveTab('responsible-ai');
                    setMoreDrawerOpen(false);
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-2 ${
                    activeTab === 'responsible-ai'
                      ? 'bg-[#E5EBD8] border-[#91A779] text-[#30483B]'
                      : 'bg-[#F0F0E7] border-[#E5EBD8] text-[#303832] hover:bg-[#E5EBD8]/60'
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-[#303832] text-[#E5EBD8] flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-sm">Responsible AI</div>
                    <div className="text-xs text-[#777E79]">Ethics & safety principles</div>
                  </div>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Persistent Bottom Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-[#E5EBD8] py-2 px-3 lg:hidden shadow-[0_-8px_30px_rgba(48,56,50,0.08)]">
        <div className="flex items-center justify-around relative">
          {/* Home */}
          <button
            id="mobile-nav-home"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-colors ${
              activeTab === 'home' ? 'text-[#30483B] font-bold' : 'text-[#777E79] hover:text-[#303832]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px]">Home</span>
          </button>

          {/* Ask AI */}
          <button
            id="mobile-nav-chat"
            onClick={() => setActiveTab('chat')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-colors ${
              activeTab === 'chat' ? 'text-[#30483B] font-bold' : 'text-[#777E79] hover:text-[#303832]'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-[11px]">Ask AI</span>
          </button>

          {/* Center Prominent Scan Button */}
          <div className="-mt-6">
            <button
              id="mobile-nav-scan-cta"
              onClick={() => setActiveTab('scan')}
              className="w-14 h-14 rounded-[18px] bg-[#30483B] hover:bg-[#526B50] text-white flex items-center justify-center shadow-lg shadow-[#30483B]/30 active:scale-95 transition-transform border-4 border-white"
              aria-label="Scan Waste"
            >
              <Camera className="w-6 h-6" />
            </button>
          </div>

          {/* Impact */}
          <button
            id="mobile-nav-impact"
            onClick={() => setActiveTab('impact')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-colors ${
              activeTab === 'impact' ? 'text-[#30483B] font-bold' : 'text-[#777E79] hover:text-[#303832]'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="text-[11px]">Impact</span>
          </button>

          {/* More Drawer Trigger */}
          <button
            id="mobile-nav-more"
            onClick={() => setMoreDrawerOpen(true)}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-colors ${
              moreDrawerOpen || ['centers', 'guide', 'responsible-ai', 'history'].includes(activeTab)
                ? 'text-[#30483B] font-bold'
                : 'text-[#777E79] hover:text-[#303832]'
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span className="text-[11px]">More</span>
          </button>
        </div>
      </div>
    </>
  );
};
