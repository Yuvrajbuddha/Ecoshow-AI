import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, CheckCircle2, Scan, Layers, Leaf } from 'lucide-react';

export const HeroIllustration: React.FC = () => {
  return (
    <div className="relative w-full max-w-xl mx-auto flex flex-col items-center justify-center p-2 sm:p-4">
      {/* Background Ambient Glow */}
      <div className="absolute -inset-4 bg-gradient-to-tr from-[#E5EBD8]/70 via-[#F0F0E7]/60 to-[#91A779]/25 rounded-3xl blur-3xl -z-10 pointer-events-none" />

      {/* Main Glassmorphism Card Showcase */}
      <div className="w-full bg-white/95 backdrop-blur-md rounded-[28px] border border-[#E5EBD8] shadow-[0_24px_70px_rgba(48,72,59,0.12)] p-5 sm:p-7 space-y-5">
        {/* Card Header: AI Vision Live Process */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E5EBD8]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#526B50] animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#303832]">
              AI sorting workspace
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#30483B] text-white border border-[#526B50] text-[10px] font-bold">
          Live inference
          </span>
        </div>

        {/* The 3-Step Visual Flow: Waste Image → AI Analysis → Correct Bin */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 items-center relative">
          {/* Step 1: Waste Image */}
          <div className="flex flex-col items-center text-center space-y-2 p-2.5 sm:p-3 rounded-2xl bg-[#F0F0E7] border border-[#E5EBD8] shadow-2xs">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white border border-[#E5EBD8] flex items-center justify-center text-2xl shadow-xs relative overflow-hidden group">
              <span className="group-hover:scale-110 transition-transform">🧴</span>
              <div className="absolute inset-0 border border-[#91A779]/30 rounded-2xl pointer-events-none" />
            </div>
            <div>
              <div className="text-[11px] sm:text-xs font-bold text-[#303832]">Waste Image</div>
              <div className="text-[9px] sm:text-[10px] text-[#777E79] font-medium">PET Bottle</div>
            </div>
          </div>

          {/* Connector Arrow 1 */}
          <div className="absolute left-[31%] top-1/3 -translate-y-1/2 z-10 hidden sm:flex items-center justify-center w-6 h-6 rounded-full bg-[#E5EBD8] text-[#30483B] border border-[#91A779]/50 shadow-2xs">
            <ArrowRight className="w-3.5 h-3.5" />
          </div>

          {/* Step 2: AI Analysis */}
          <div className="flex flex-col items-center text-center space-y-2 p-2.5 sm:p-3 rounded-2xl bg-[#E5EBD8]/75 border border-[#91A779]/60 shadow-2xs relative">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#30483B] text-white flex items-center justify-center shadow-md shadow-[#30483B]/20 relative overflow-hidden">
              <Scan className="w-6 h-6 text-[#E5EBD8] animate-pulse" />
              {/* Animated scanning laser */}
              <motion.div
                className="absolute inset-x-0 h-0.5 bg-[#91A779] shadow-[0_0_8px_#E5EBD8]"
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
            <div>
              <div className="text-[11px] sm:text-xs font-bold text-[#30483B]">AI Analysis</div>
              <div className="text-[9px] sm:text-[10px] text-[#526B50] font-bold">94% Match</div>
            </div>
          </div>

          {/* Connector Arrow 2 */}
          <div className="absolute right-[31%] top-1/3 -translate-y-1/2 z-10 hidden sm:flex items-center justify-center w-6 h-6 rounded-full bg-[#E5EBD8] text-[#30483B] border border-[#91A779]/50 shadow-2xs">
            <ArrowRight className="w-3.5 h-3.5" />
          </div>

          {/* Step 3: Correct Bin */}
          <div className="flex flex-col items-center text-center space-y-2 p-2.5 sm:p-3 rounded-2xl bg-[#F0F0E7] border border-[#91A779]/50 shadow-2xs">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#526B50] text-white flex items-center justify-center text-xl shadow-md shadow-[#30483B]/20">
              <span>♻️</span>
            </div>
            <div>
              <div className="text-[11px] sm:text-xs font-bold text-[#303832]">Correct Bin</div>
              <div className="text-[9px] sm:text-[10px] text-[#526B50] font-bold">Dry Recyclable</div>
            </div>
          </div>
        </div>

        {/* Live Classification Result Snapshot Box */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-[#30483B] via-[#303832] to-[#303832] text-white space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold flex items-center gap-1.5 text-[#E5EBD8]">
              <CheckCircle2 className="w-4 h-4 text-[#91A779]" />
              <span>Identified: Plastic Beverage Bottle</span>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-mono font-bold text-[#E5EBD8]">
              PET #1
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/10 text-[11px]">
            <div>
              <span className="text-[#91A779] block text-[10px]">Destination:</span>
              <span className="font-bold text-white">Blue Dry Recyclables Bin</span>
            </div>
            <div>
              <span className="text-[#91A779] block text-[10px]">Eco Impact:</span>
              <span className="font-bold text-[#E5EBD8]">~0.12 kg CO₂e Diverted</span>
            </div>
          </div>
        </div>

        {/* Mini Trust Footer */}
        <div className="flex items-center justify-between text-xs text-[#777E79] font-medium px-1">
          <span className="flex items-center gap-1.5 text-[#30483B] font-semibold">
            <Leaf className="w-3.5 h-3.5 text-[#526B50]" />
            <span>Circular Economy Compliant</span>
          </span>
          <span className="text-[#777E79] text-[11px]">Instant 3-Second Guidance</span>
        </div>
      </div>
    </div>
  );
};
