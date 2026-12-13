import React from 'react';
import { 
  ShieldCheck, 
  Leaf, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  Info, 
  Scale, 
  Database,
  Lock,
  Eye,
  Cpu,
  FileCheck
} from 'lucide-react';

export const ResponsibleAIPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Header */}
      <div className="space-y-3 pb-6 border-b border-[#E5EBD8]">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5EBD8] text-[#30483B] text-xs font-bold border border-[#91A779]/50">
          <ShieldCheck className="w-3.5 h-3.5 text-[#526B50]" />
          <span>AI Ethics & Environmental Governance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#303832] font-['Space_Grotesk',sans-serif]">
          Responsible AI & Transparency Framework
        </h1>
        <p className="text-[#777E79] text-sm sm:text-base leading-relaxed max-w-3xl">
          EcoSort AI is designed under strict ethical principles to prevent waste contamination, protect public health, ensure carbon accounting honesty, and safeguard user privacy.
        </p>
      </div>

      {/* THREE GOVERNANCE HIGHLIGHTS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs space-y-2">
          <div className="w-9 h-9 rounded-xl bg-[#E5EBD8] text-[#30483B] flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <div className="font-bold text-sm text-[#303832]">Ephemeral Visual Data</div>
          <p className="text-xs text-[#777E79] leading-relaxed">
            Uploaded item images are streamed to Gemini in-memory and are never stored, logged, or used for model training.
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs space-y-2">
          <div className="w-9 h-9 rounded-xl bg-[#F0F0E7] text-[#526B50] border border-[#E5EBD8] flex items-center justify-center">
            <Scale className="w-4 h-4" />
          </div>
          <div className="font-bold text-sm text-[#303832]">Calibrated Confidence</div>
          <p className="text-xs text-[#777E79] leading-relaxed">
            Every classification displays an exact confidence rating. Classifications below 65% trigger mandatory caution flags.
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs space-y-2">
          <div className="w-9 h-9 rounded-xl bg-[#30483B] text-[#E5EBD8] flex items-center justify-center">
            <Leaf className="w-4 h-4" />
          </div>
          <div className="font-bold text-sm text-[#303832]">Anti-Greenwashing</div>
          <p className="text-xs text-[#777E79] leading-relaxed">
            CO2e savings are modeled on peer-reviewed EPA WARM benchmarks, avoiding exaggerated marketing claims.
          </p>
        </div>
      </div>

      {/* 5 CORE RESPONSIBLE AI PILLARS */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#303832] font-['Space_Grotesk',sans-serif]">
          5 Core Ethical Pillars
        </h2>

        {/* Pillar 1 */}
        <div className="p-6 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E5EBD8] text-[#30483B] border border-[#91A779]/50 flex items-center justify-center font-bold text-sm">
              01
            </div>
            <div>
              <h3 className="font-bold text-base text-[#303832]">
                Transparent Uncertainty & Confidence Calibration
              </h3>
              <p className="text-xs text-[#777E79]">Communicating AI limits clearly</p>
            </div>
          </div>
          <p className="text-sm text-[#777E79] leading-relaxed">
            EcoSort AI explicitly displays confidence percentages on every visual identification. When confidence falls below 65%, the system immediately flags the result with caution notices advising manual verification rather than guessing blindly.
          </p>
          <div className="text-xs text-[#303832] bg-[#F0F0E7] p-3 rounded-2xl border border-[#91A779]/50 font-medium">
            Rule: The AI will state "Uncertain polymer - verify label" rather than risking batch contamination at recycling facilities.
          </div>
        </div>

        {/* Pillar 2 */}
        <div className="p-6 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#30483B] text-white flex items-center justify-center font-bold text-sm">
              02
            </div>
            <div>
              <h3 className="font-bold text-base text-[#303832]">
                Anti-Greenwashing & Scientific Honesty
              </h3>
              <p className="text-xs text-[#777E79]">No inflated sustainability claims</p>
            </div>
          </div>
          <p className="text-sm text-[#777E79] leading-relaxed">
            All carbon emissions avoided (CO2e) and ecological impact figures are transparently labeled as life-cycle assessment models. Eco Scores are clearly defined as behavioral gamification metrics rather than direct ecological offsets.
          </p>
          <div className="text-xs text-[#30483B] bg-[#E5EBD8]/70 p-3 rounded-2xl border border-[#91A779]/50 font-medium">
            Data Source: EPA Waste Reduction Model (WARM) v15 & European Environment Agency circular indicators.
          </div>
        </div>

        {/* Pillar 3 */}
        <div className="p-6 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#303832] text-[#F0F0E7] flex items-center justify-center font-bold text-sm">
              03
            </div>
            <div>
              <h3 className="font-bold text-base text-[#303832]">
                Safety-First Hazardous Containment
              </h3>
              <p className="text-xs text-[#777E79]">Zero tolerance for toxic mishandling</p>
            </div>
          </div>
          <p className="text-sm text-[#777E79] leading-relaxed">
            Items containing lithium batteries, corrosives, heavy metals, or biohazards trigger prominent full-width containment alerts. The application refuses to recommend curbside disposal for hazardous materials and routes users directly to certified disposal facilities.
          </p>
          <div className="text-xs text-[#303832] bg-[#F0F0E7] p-3 rounded-2xl border border-[#303832]/30 font-medium">
            Protocol: Immediate redirect to municipal hazardous collection; warns against fires caused by compacted lithium pouch cells.
          </div>
        </div>

        {/* Pillar 4 */}
        <div className="p-6 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#526B50] text-white flex items-center justify-center font-bold text-sm">
              04
            </div>
            <div>
              <h3 className="font-bold text-base text-[#303832]">
                Grounding via Retrieval-Augmented Generation (RAG)
              </h3>
              <p className="text-xs text-[#777E79]">Eliminating hallucinations with verified facts</p>
            </div>
          </div>
          <p className="text-sm text-[#777E79] leading-relaxed">
            Our conversational assistant pulls directly from established municipal guidelines, SPI resin coding standards, and Basel Convention waste frameworks before generating answers, citing sources on every response.
          </p>
          <div className="text-xs text-[#30483B] bg-[#E5EBD8]/70 p-3 rounded-2xl border border-[#91A779]/50 font-medium">
            Standard: Responses cite verified polymer specs (e.g. SPI ASTM D7611) and clear contamination boundaries.
          </div>
        </div>

        {/* Pillar 5 */}
        <div className="p-6 rounded-3xl bg-white border border-[#E5EBD8] shadow-xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#91A779]/40 text-[#30483B] flex items-center justify-center font-bold text-sm">
              05
            </div>
            <div>
              <h3 className="font-bold text-base text-[#303832]">
                Local Municipal Disclaimers & Inclusivity
              </h3>
              <p className="text-xs text-[#777E79]">Acknowledging regional infrastructure variations</p>
            </div>
          </div>
          <p className="text-sm text-[#777E79] leading-relaxed">
            Because waste infrastructure varies by country and municipality (e.g. dual-stream vs. single-stream vs. deposit return schemes), EcoSort AI highlights that recommendations serve as general best practices and encourages checking local county ordinances.
          </p>
          <div className="text-xs text-[#30483B] bg-[#F0F0E7] p-3 rounded-2xl border border-[#E5EBD8] font-medium">
            Action: Direct links to search disposal depots by zipcode or regional authority.
          </div>
        </div>
      </div>
    </div>
  );
};
