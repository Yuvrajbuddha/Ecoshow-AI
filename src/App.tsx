import React, { useState, useEffect } from 'react';
import { ActiveTab, WasteAnalysisResult, ImpactMetrics, AchievementBadge } from './types';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HomePage } from './components/pages/HomePage';
import { ScanWastePage } from './components/pages/ScanWastePage';
import { AnalysisResultView } from './components/pages/AnalysisResultView';
import { AskAIPage } from './components/pages/AskAIPage';
import { ImpactDashboardPage } from './components/pages/ImpactDashboardPage';
import { DisposalCentersPage } from './components/pages/DisposalCentersPage';
import { WasteGuidePage } from './components/pages/WasteGuidePage';
import { ResponsibleAIPage } from './components/pages/ResponsibleAIPage';
import { RecyclingHistoryGalleryPage } from './components/pages/RecyclingHistoryGalleryPage';
import { EMPTY_IMPACT_METRICS } from './services/sampleData';
import { analyzeWasteImage } from './services/AIService';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { CommandPalette } from './components/CommandPalette';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [currentAnalysis, setCurrentAnalysis] = useState<WasteAnalysisResult | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [isReanalyzing, setIsReanalyzing] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('ecosort_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('ecosort_theme', theme);
    } catch {
      // Theme persistence is optional in restricted browser contexts.
    }
  }, [theme]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsCommandPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  // User impact statistics with localStorage persistence
  const [metrics, setMetrics] = useState<ImpactMetrics>(() => {
    try {
      const saved = localStorage.getItem('ecosort_metrics');
      return saved ? JSON.parse(saved) : EMPTY_IMPACT_METRICS;
    } catch {
      return EMPTY_IMPACT_METRICS;
    }
  });

  const [badges, setBadges] = useState<AchievementBadge[]>(() => {
    try {
      const saved = localStorage.getItem('ecosort_badges');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [recentScans, setRecentScans] = useState<WasteAnalysisResult[]>(() => {
    try {
      const saved = localStorage.getItem('ecosort_recent_scans');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  // Save metrics on change
  useEffect(() => {
    try {
      localStorage.setItem('ecosort_metrics', JSON.stringify(metrics));
    } catch (e) {}
  }, [metrics]);

  useEffect(() => {
    try {
      localStorage.setItem('ecosort_badges', JSON.stringify(badges));
    } catch (e) {}
  }, [badges]);

  useEffect(() => {
    try {
      localStorage.setItem('ecosort_recent_scans', JSON.stringify(recentScans));
    } catch (e) {}
  }, [recentScans]);

  // Handle successful scan or sample selection
  const handleAnalysisComplete = (result: WasteAnalysisResult) => {
    setCurrentAnalysis(result);
    // Switch to scan tab if not already on it
    setActiveTab('scan');
  };

  const handleStartScan = () => {
    setCurrentAnalysis(null);
    setActiveTab('scan');
  };

  const handleResetScan = () => {
    setCurrentAnalysis(null);
  };

  const handleDeleteScan = (id: string) => {
    setRecentScans((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setRecentScans([]);
  };

  const handleRestoreDefaults = () => {
    setRecentScans([]);
  };

  const handleRefineScan = async (hint: string) => {
    if (!currentAnalysis?.imageUrl) return;
    setIsReanalyzing(true);
    try {
      const refined = await analyzeWasteImage(
        currentAnalysis.imageUrl,
        'image/jpeg',
        undefined,
        hint
      );
      setCurrentAnalysis(refined);
    } catch (err) {
      console.error('Failed to refine waste analysis:', err);
    } finally {
      setIsReanalyzing(false);
    }
  };

  // Log scan into impact dashboard
  const handleLogScanToImpact = (result: WasteAnalysisResult) => {
    setMetrics((prev) => {
      const cat = result.category;
      const breakdownKey =
        cat === 'recyclable'
          ? 'recyclable'
          : cat === 'organic'
          ? 'organic'
          : cat === 'ewaste'
          ? 'ewaste'
          : cat === 'hazardous'
          ? 'hazardous'
          : 'general';

      const addedCarbon =
        cat === 'recyclable'
          ? 0.4
          : cat === 'organic'
          ? 0.3
          : cat === 'ewaste'
          ? 1.2
          : 0.1;

      return {
        ...prev,
        itemsScanned: prev.itemsScanned + 1,
        correctlySorted: prev.correctlySorted + 1,
        totalCarbonSavedKg: prev.totalCarbonSavedKg + addedCarbon,
        ecoPoints: prev.ecoPoints + 10,
        categoryBreakdown: {
          ...prev.categoryBreakdown,
          [breakdownKey]: prev.categoryBreakdown[breakdownKey] + 1,
        },
      };
    });

    setRecentScans((prev) => [result, ...prev.filter((p) => p.id !== result.id)].slice(0, 50));
  };

  const handleResetUserData = () => {
    setMetrics(EMPTY_IMPACT_METRICS);
    setBadges([]);
    setRecentScans([]);
  };

  return (
    <div className="premium-shell min-h-screen text-[#303832] flex flex-col antialiased pb-20 lg:pb-0">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onStartScan={handleStartScan}
        theme={theme}
        onToggleTheme={() => setTheme((current) => current === 'light' ? 'dark' : 'light')}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <HomePage
                setActiveTab={setActiveTab}
                onStartScan={handleStartScan}
                onAnalysisComplete={handleAnalysisComplete}
                recentScans={recentScans}
                metrics={metrics}
                onSelectScan={(item) => {
                  setCurrentAnalysis(item);
                  setActiveTab('scan');
                }}
              />
            </motion.div>
          )}

          {activeTab === 'scan' && (
            <motion.div
              key="scan"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {currentAnalysis ? (
                <AnalysisResultView
                  result={currentAnalysis}
                  onResetScan={handleResetScan}
                  onNavigateTab={setActiveTab}
                  onLogScanToImpact={handleLogScanToImpact}
                  onRefineScan={handleRefineScan}
                  isReanalyzing={isReanalyzing}
                />
              ) : (
                <ScanWastePage
                  onAnalysisComplete={handleAnalysisComplete}
                  isDemoMode={isDemoMode}
                />
              )}
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <RecyclingHistoryGalleryPage
                scans={recentScans}
                onSelectScan={(item) => {
                  setCurrentAnalysis(item);
                  setActiveTab('scan');
                }}
                onDeleteScan={handleDeleteScan}
                onClearHistory={handleClearHistory}
                onRestoreDefaults={handleRestoreDefaults}
                setActiveTab={setActiveTab}
                onAskAIWithItem={(item) => {
                  setActiveTab('chat');
                }}
              />
            </motion.div>
          )}

          {activeTab === 'chat' && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <AskAIPage isDemoMode={isDemoMode} />
            </motion.div>
          )}

          {activeTab === 'impact' && (
            <motion.div
              key="impact"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <ImpactDashboardPage
                metrics={metrics}
                recentScans={recentScans}
                badges={badges}
                onNavigateTab={setActiveTab}
                onSelectScan={(item) => {
                  setCurrentAnalysis(item);
                  setActiveTab('scan');
                }}
                onLogItem={handleLogScanToImpact}
              />
            </motion.div>
          )}

          {activeTab === 'centers' && (
            <motion.div
              key="centers"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <DisposalCentersPage />
            </motion.div>
          )}

          {activeTab === 'guide' && (
            <motion.div
              key="guide"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <WasteGuidePage />
            </motion.div>
          )}

          {activeTab === 'responsible-ai' && (
            <motion.div
              key="responsible-ai"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <ResponsibleAIPage />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E5EBD8] bg-white py-12 text-[#777E79] text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="font-editorial font-semibold text-base tracking-tight text-[#303832]">
                EcoSort <span className="text-[#526B50]">AI</span>
              </span>
              <span className="text-[#91A779]">·</span>
              <span className="text-[#777E79]">Smart Waste Identification &amp; Disposal Guidance</span>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#777E79]">
              <button
                type="button"
                onClick={() => setActiveTab('guide')}
                className="hover:text-[#30483B] transition-colors"
              >
                Waste Guide
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('centers')}
                className="hover:text-[#30483B] transition-colors"
              >
                Disposal Center
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('responsible-ai')}
                className="hover:text-[#30483B] flex items-center gap-1 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#526B50]" />
                <span>Advanced Tools: Audit</span>
              </button>
            </div>
          </div>

          <div className="border-t border-[#E5EBD8] pt-5 text-[#777E79] text-[11px] text-center sm:text-left">
            <p>
              Aligned with UN Sustainable Development Goals (SDG 11 &amp; SDG 12). Verify local municipal sorting rules when needed.
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onStartScan={handleStartScan}
      />
      <CommandPalette
        open={isCommandPaletteOpen}
        activeTab={activeTab}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={(tab) => {
          if (tab === 'scan') {
            handleStartScan();
          } else {
            setActiveTab(tab);
          }
        }}
      />
    </div>
  );
}
