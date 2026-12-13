import React from 'react';
import { ActiveTab, WasteAnalysisResult } from '../../types';
import { HeroIllustration } from '../HeroIllustration';
import {
  Camera,
  Sparkles,
  BarChart3,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Leaf,
  Globe2,
  Recycle,
  Eye,
  Compass,
} from 'lucide-react';
import { motion } from 'motion/react';
import { SAMPLE_WASTE_ITEMS } from '../../services/sampleData';

interface HomePageProps {
  setActiveTab: (tab: ActiveTab) => void;
  onSelectSampleScan: (item: WasteAnalysisResult) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  setActiveTab,
  onSelectSampleScan,
}) => {
  return (
    <div className="w-full space-y-20 sm:space-y-28 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative pt-8 sm:pt-14 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[44rem] h-[28rem] rounded-full bg-[#E5EBD8]/70 blur-3xl pointer-events-none" />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* Left Column: Copy & Actions */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 space-y-7 text-center lg:text-left"
            >
              {/* Trust/Technology Badges */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#30483B] text-xs font-bold border border-[#E5EBD8] shadow-sm">
                  <Eye className="w-3.5 h-3.5 text-[#526B50]" />
                  <span>AI Vision</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#30483B] text-xs font-bold border border-[#E5EBD8] shadow-sm">
                  <Recycle className="w-3.5 h-3.5 text-[#526B50]" />
                  <span>Smart Segregation</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#30483B] text-xs font-bold border border-[#E5EBD8] shadow-sm">
                  <Leaf className="w-3.5 h-3.5 text-[#91A779]" />
                  <span>Eco Impact</span>
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="text-5xl sm:text-6xl lg:text-[4.65rem] font-extrabold tracking-[-0.055em] text-[#303832] leading-[0.98]">
                Turn waste into <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#30483B] via-[#526B50] to-[#91A779]">
                  a better future.
                </span>
              </h1>

              {/* Subheading */}
              <p className="text-base sm:text-lg text-[#777E79] leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
                EcoSort AI identifies what you’re holding, explains what to do next, and turns everyday waste decisions into measurable environmental progress.
              </p>

              {/* Primary CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <button
                  id="hero-cta-scan"
                  onClick={() => setActiveTab('scan')}
                  className="w-full sm:w-auto px-7 py-4 rounded-xl bg-[#30483B] hover:bg-[#526B50] text-white font-bold text-sm shadow-lg shadow-[#30483B]/20 hover:shadow-xl transition-all flex items-center justify-center gap-2.5 active:scale-95 group border border-[#526B50]/30"
                >
                  <Camera className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span>Start scanning</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  id="hero-cta-waste-guide"
                  onClick={() => setActiveTab('guide')}
                  className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white hover:bg-[#E5EBD8]/60 text-[#303832] font-bold text-sm border border-[#E5EBD8] shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <BookOpen className="w-5 h-5 text-[#526B50]" />
                  <span>Explore EcoSort</span>
                </button>
              </div>

              {/* Small trust indicator line */}
              <div className="pt-4 border-t border-[#E5EBD8] flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-[#777E79] font-medium">
                <span className="flex items-center gap-1.5 text-[#303832]">
                  <CheckCircle2 className="w-4 h-4 text-[#526B50]" />
                  Instant Bin Matching
                </span>
                <span className="flex items-center gap-1.5 text-[#303832]">
                  <ShieldCheck className="w-4 h-4 text-[#526B50]" />
                  Hazardous Waste Screening
                </span>
                <span className="flex items-center gap-1.5 text-[#303832]">
                  <BarChart3 className="w-4 h-4 text-[#526B50]" />
                  CO₂e Diverted Metrics
                </span>
              </div>
            </motion.div>

            {/* Right Column: Hero Visual Pipeline Illustration */}
            <div className="lg:col-span-6 flex justify-center">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATISTIC / CAPABILITY CARDS (AI Waste Analysis, Smart Disposal Guidance, Environmental Impact) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: AI Waste Analysis */}
          <div className="premium-card p-7 space-y-3 group">
            <div className="w-12 h-12 rounded-2xl bg-[#E5EBD8] border border-[#91A779]/40 flex items-center justify-center text-[#30483B] group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-xl text-[#303832] font-['Space_Grotesk',sans-serif]">
              AI Waste Analysis
            </h3>
            <p className="text-sm text-[#777E79] leading-relaxed">
              Multimodal computer vision detects material chemistry, resin numbers (#1–#7), composite packaging, and soil contamination in seconds.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs font-bold text-[#526B50]">
              <span>Multimodal Vision</span>
              <span>•</span>
              <span>High Precision</span>
            </div>
          </div>

          {/* Card 2: Smart Disposal Guidance */}
          <div className="premium-card p-7 space-y-3 group">
            <div className="w-12 h-12 rounded-2xl bg-[#E5EBD8] border border-[#91A779]/40 flex items-center justify-center text-[#526B50] group-hover:scale-105 transition-transform">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-xl text-[#303832] font-['Space_Grotesk',sans-serif]">
              Smart Disposal Guidance
            </h3>
            <p className="text-sm text-[#777E79] leading-relaxed">
              Color-coded bin destinations (Blue, Green, Yellow, Red, Gray), rinse instructions, upcycling ideas, and authorized municipal drop-offs.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs font-bold text-[#526B50]">
              <span>Color-Coded Bins</span>
              <span>•</span>
              <span>Zero Guesswork</span>
            </div>
          </div>

          {/* Card 3: Environmental Impact */}
          <div className="premium-card p-7 space-y-3 group">
            <div className="w-12 h-12 rounded-2xl bg-[#E5EBD8] border border-[#91A779]/40 flex items-center justify-center text-[#30483B] group-hover:scale-105 transition-transform">
              <Leaf className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-xl text-[#303832] font-['Space_Grotesk',sans-serif]">
              Environmental Impact
            </h3>
            <p className="text-sm text-[#777E79] leading-relaxed">
              Track carbon emissions avoided (kg CO₂e), maintain eco-sorting streaks, unlock milestones, and observe your personal circular footprint.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs font-bold text-[#526B50]">
              <span>CO₂e Avoided</span>
              <span>•</span>
              <span>Gamified Streaks</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. QUICK DEMO PREVIEW (Try Sample Scans) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#30483B] via-[#303832] to-[#30483B] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-[#526B50]/40">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-72 h-72 bg-[#91A779]/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs uppercase tracking-wider font-bold text-[#91A779]">
                  Instant Interactive Demo
                </span>
                <h3 className="text-xl sm:text-2xl font-bold font-['Space_Grotesk',sans-serif] text-white">
                  Try one-click AI sorting on common household waste
                </h3>
              </div>
              <span className="text-xs text-[#E5EBD8]">
                Click any preset to simulate the complete AI analysis:
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2">
              {[
                { id: 'plastic_bottle', name: 'Plastic Bottle', icon: '🧴', cat: 'Recyclable' },
                { id: 'banana_peel', name: 'Banana Peel', icon: '🍌', cat: 'Organic' },
                { id: 'mobile_charger', name: 'Mobile Charger', icon: '🔌', cat: 'E-Waste' },
                { id: 'aluminum_can', name: 'Soda Can', icon: '🥫', cat: 'Recyclable' },
                { id: 'used_battery', name: 'AA Battery', icon: '🔋', cat: 'Hazardous' },
                { id: 'pizza_box', name: 'Pizza Box', icon: '🍕', cat: 'Contaminated' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectSampleScan(SAMPLE_WASTE_ITEMS[item.id])}
                  className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-[#91A779]/25 hover:border-[#91A779]/70 text-left transition-all group flex flex-col justify-between"
                >
                  <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <div>
                    <div className="font-semibold text-xs text-white group-hover:text-[#E5EBD8] transition-colors">
                      {item.name}
                    </div>
                    <div className="text-[10px] text-[#E5EBD8]/80">{item.cat}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW ECOSORT WORKS (AI-powered waste recognition, Smart disposal guidance, Environmental impact tracking, Educational waste guide) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs uppercase tracking-wider font-bold text-[#30483B] bg-[#E5EBD8] px-3 py-1 rounded-full border border-[#91A779]/40">
            Intelligent Workflow
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#303832] font-['Space_Grotesk',sans-serif]">
            How EcoSort Works
          </h2>
          <p className="text-sm sm:text-base text-[#777E79]">
            A comprehensive 4-pillar system guiding you from initial visual capture to long-term circular impact.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Pillar 1 */}
          <div className="p-6 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs hover:shadow-md hover:border-[#91A779] transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#30483B] text-[#E5EBD8] flex items-center justify-center font-black text-lg">
              1
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-base text-[#303832]">
                AI-Powered Waste Recognition
              </h3>
              <p className="text-xs sm:text-sm text-[#777E79] leading-relaxed">
                Snap or upload any photo. Multimodal vision instantly classifies material integrity, resin codes, and contamination levels.
              </p>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="p-6 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs hover:shadow-md hover:border-[#91A779] transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#526B50] text-white flex items-center justify-center font-black text-lg">
              2
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-base text-[#303832]">
                Smart Disposal Guidance
              </h3>
              <p className="text-xs sm:text-sm text-[#777E79] leading-relaxed">
                Receive exact color-coded bin recommendations, preparation steps (rinsing, lid separation), and safety alerts for hazardous materials.
              </p>
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="p-6 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs hover:shadow-md hover:border-[#91A779] transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#91A779] text-[#303832] flex items-center justify-center font-black text-lg">
              3
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-base text-[#303832]">
                Environmental Impact Tracking
              </h3>
              <p className="text-xs sm:text-sm text-[#777E79] leading-relaxed">
                Log sorted items to monitor cumulative CO₂e emissions diverted, build daily sorting streaks, and unlock sustainability badges.
              </p>
            </div>
          </div>

          {/* Pillar 4 */}
          <div className="p-6 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs hover:shadow-md hover:border-[#91A779] transition-all space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E5EBD8] text-[#30483B] flex items-center justify-center font-black text-lg border border-[#91A779]/40">
              4
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-base text-[#303832]">
                Educational Waste Guide
              </h3>
              <p className="text-xs sm:text-sm text-[#777E79] leading-relaxed">
                Explore an extensive library covering plastic resin codes (#1–#7), myth busters, and ask our RAG-grounded AI assistant any question.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. UNITED NATIONS SUSTAINABLE DEVELOPMENT GOALS (SDG) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#30483B] text-white rounded-3xl p-8 sm:p-12 border border-[#526B50]/60 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#526B50]/60 text-[#E5EBD8] text-xs font-bold border border-[#91A779]/40">
                <Globe2 className="w-3.5 h-3.5 text-[#91A779]" />
                <span>UN Global Goals Alignment</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold font-['Space_Grotesk',sans-serif] text-white">
                Powering Global Sustainable Waste Reduction
              </h3>
              <p className="text-[#E5EBD8]/90 text-sm sm:text-base leading-relaxed">
                EcoSort AI directly supports the United Nations 2030 Agenda for Sustainable Development by providing transparent, AI-driven circular economy education and contamination prevention.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* SDG 12 */}
              <div className="p-5 rounded-2xl bg-[#303832]/75 border border-[#91A779]/40 space-y-2">
                <div className="text-xs font-bold text-[#91A779]">SDG GOAL 12</div>
                <div className="font-extrabold text-sm text-white">
                  Responsible Consumption & Production
                </div>
                <p className="text-xs text-[#E5EBD8]/85 leading-relaxed">
                  Substantially reduce municipal waste generation through prevention, reduction, recycling, and reuse.
                </p>
              </div>

              {/* SDG 11 */}
              <div className="p-5 rounded-2xl bg-[#526B50]/45 border border-[#91A779]/40 space-y-2">
                <div className="text-xs font-bold text-[#E5EBD8]">SDG GOAL 11</div>
                <div className="font-extrabold text-sm text-white">
                  Sustainable Cities & Communities
                </div>
                <p className="text-xs text-[#E5EBD8]/85 leading-relaxed">
                  Reduce the adverse per capita environmental impact of urban centers with accurate segregation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
