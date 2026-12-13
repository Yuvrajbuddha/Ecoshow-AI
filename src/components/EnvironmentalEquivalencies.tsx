import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  TreePine, 
  Car, 
  Lightbulb, 
  Droplets, 
  Smartphone, 
  Sparkles, 
  Calculator, 
  TrendingUp, 
  ArrowRight,
  Info
} from 'lucide-react';

interface EnvironmentalEquivalenciesProps {
  totalCarbonSavedKg: number;
}

export const EnvironmentalEquivalencies: React.FC<EnvironmentalEquivalenciesProps> = ({
  totalCarbonSavedKg,
}) => {
  // Interactive projection: additional items sorted per week
  const [weeklyExtraItems, setWeeklyExtraItems] = useState<number>(5);

  // Environmental equivalency factors (standard EPA and GHG protocol estimates):
  // 1 kg CO2 avoided ≈ 2.48 miles driven by avg passenger vehicle
  // 1 kg CO2 avoided ≈ 0.045 urban tree seedlings grown for 10 years
  // 1 kg CO2 avoided ≈ 38.5 hours of 10W LED bulb lighting
  // 1 kg CO2 avoided ≈ 14.2 liters of freshwater conserved in circular manufacturing
  // 1 kg CO2 avoided ≈ 122 smartphone recharges

  const treesEquiv = (totalCarbonSavedKg * 0.045).toFixed(1);
  const milesEquiv = Math.round(totalCarbonSavedKg * 2.48);
  const ledHours = Math.round(totalCarbonSavedKg * 38.5);
  const waterLiters = Math.round(totalCarbonSavedKg * 14.2);
  const phoneCharges = Math.round(totalCarbonSavedKg * 122);

  // Projection math: avg 0.15 kg CO2e per properly segregated household item
  const projectedExtraAnnualCarbon = (weeklyExtraItems * 52 * 0.15);
  const totalProjectedAnnualCarbon = (totalCarbonSavedKg + projectedExtraAnnualCarbon);
  const projectedAnnualTrees = (totalProjectedAnnualCarbon * 0.045).toFixed(1);
  const projectedAnnualMiles = Math.round(totalProjectedAnnualCarbon * 2.48);

  return (
    <div className="bg-white rounded-3xl p-6 border border-[#E5EBD8] shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5EBD8] pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E5EBD8] text-[#30483B] text-[11px] font-bold border border-[#91A779]/50 mb-1">
            <Sparkles className="w-3 h-3 text-[#526B50]" />
            <span>Tangible Real-World Equivalence</span>
          </div>
          <h3 className="font-bold text-lg text-[#303832] font-['Space_Grotesk',sans-serif]">
            What Your {totalCarbonSavedKg.toFixed(1)} kg CO₂e Saved Means
          </h3>
          <p className="text-xs text-[#777E79]">
            Based on standard EPA greenhouse gas equivalencies and circular lifecycle data.
          </p>
        </div>

        <div className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#F0F0E7] text-[#303832] border border-[#E5EBD8] flex items-center gap-1.5 self-start sm:self-auto">
          <Calculator className="w-3.5 h-3.5 text-[#526B50]" />
          <span>Live Conversions</span>
        </div>
      </div>

      {/* 5 Real-World Equivalencies Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Metric 1: Trees Seedlings */}
        <div className="p-4 rounded-2xl bg-[#E5EBD8]/65 border border-[#91A779]/40 flex flex-col justify-between space-y-2">
          <div className="w-9 h-9 rounded-xl bg-white/80 text-[#30483B] flex items-center justify-center">
            <TreePine className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#30483B] font-['Space_Grotesk',sans-serif]">
              {treesEquiv}
            </div>
            <div className="text-xs font-bold text-[#303832]">Tree Seedlings</div>
            <div className="text-[11px] text-[#526B50] leading-tight mt-0.5">
              Grown for 10 yrs carbon absorption
            </div>
          </div>
        </div>

        {/* Metric 2: Miles of Car Travel */}
        <div className="p-4 rounded-2xl bg-[#F0F0E7] border border-[#E5EBD8] flex flex-col justify-between space-y-2">
          <div className="w-9 h-9 rounded-xl bg-[#E5EBD8] text-[#526B50] flex items-center justify-center">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#303832] font-['Space_Grotesk',sans-serif]">
              {milesEquiv}
            </div>
            <div className="text-xs font-bold text-[#30483B]">Miles Avoided</div>
            <div className="text-[11px] text-[#777E79] leading-tight mt-0.5">
              Gasoline car driving emissions spared
            </div>
          </div>
        </div>

        {/* Metric 3: LED Bulb Energy */}
        <div className="p-4 rounded-2xl bg-[#E5EBD8]/65 border border-[#91A779]/40 flex flex-col justify-between space-y-2">
          <div className="w-9 h-9 rounded-xl bg-white/80 text-[#30483B] flex items-center justify-center">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#30483B] font-['Space_Grotesk',sans-serif]">
              {ledHours}
            </div>
            <div className="text-xs font-bold text-[#303832]">LED Lighting Hrs</div>
            <div className="text-[11px] text-[#526B50] leading-tight mt-0.5">
              Clean home illumination saved
            </div>
          </div>
        </div>

        {/* Metric 4: Water Conserved */}
        <div className="p-4 rounded-2xl bg-[#F0F0E7] border border-[#E5EBD8] flex flex-col justify-between space-y-2">
          <div className="w-9 h-9 rounded-xl bg-[#E5EBD8] text-[#526B50] flex items-center justify-center">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#303832] font-['Space_Grotesk',sans-serif]">
              {waterLiters} L
            </div>
            <div className="text-xs font-bold text-[#30483B]">Water Conserved</div>
            <div className="text-[11px] text-[#777E79] leading-tight mt-0.5">
              Freshwater saved via circular recycling
            </div>
          </div>
        </div>

        {/* Metric 5: Phone Charges */}
        <div className="p-4 rounded-2xl bg-[#E5EBD8]/65 border border-[#91A779]/40 flex flex-col justify-between space-y-2 col-span-2 sm:col-span-1">
          <div className="w-9 h-9 rounded-xl bg-white/80 text-[#30483B] flex items-center justify-center">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-[#30483B] font-['Space_Grotesk',sans-serif]">
              {phoneCharges.toLocaleString()}
            </div>
            <div className="text-xs font-bold text-[#303832]">Phone Recharges</div>
            <div className="text-[11px] text-[#526B50] leading-tight mt-0.5">
              Full smartphone battery cycles
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Annual Projection Simulator */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[#30483B] to-[#303832] text-white space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#91A779]" />
            <h4 className="font-bold text-sm text-white font-['Space_Grotesk',sans-serif]">
              Interactive Future Impact Forecast
            </h4>
          </div>
          <span className="text-xs text-[#E5EBD8] font-mono bg-white/10 px-2.5 py-1 rounded-lg border border-[#91A779]/40">
            +{weeklyExtraItems} extra items/week = +{projectedExtraAnnualCarbon.toFixed(1)} kg CO₂e/yr
          </span>
        </div>

        <p className="text-xs text-[#E5EBD8]/90">
          Simulate how increasing your weekly recycling consistency compounds your environmental footprint over 12 months:
        </p>

        {/* Slider */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold text-[#E5EBD8]">
            <span>Extra items sorted per week:</span>
            <span className="text-[#91A779] font-mono text-sm font-black">
              {weeklyExtraItems} items/wk
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="30"
            step="1"
            value={weeklyExtraItems}
            onChange={(e) => setWeeklyExtraItems(Number(e.target.value))}
            className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#91A779]"
          />
          <div className="flex justify-between text-[10px] text-[#E5EBD8]/75">
            <span>+1 item (Light habit)</span>
            <span>+15 items (Dedicated)</span>
            <span>+30 items (Zero-waste hero)</span>
          </div>
        </div>

        {/* Projected 1-Year Results */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/15 text-xs">
          <div className="bg-white/10 p-3 rounded-xl border border-white/10">
            <div className="text-[#E5EBD8]/75 text-[10px] uppercase font-bold">1-Year Total Diverted</div>
            <div className="text-lg font-black text-[#E5EBD8] font-['Space_Grotesk',sans-serif] mt-0.5">
              {totalProjectedAnnualCarbon.toFixed(1)} kg CO₂e
            </div>
            <div className="text-[10px] text-[#E5EBD8]/75">Cumulative footprint avoided</div>
          </div>

          <div className="bg-white/10 p-3 rounded-xl border border-white/10">
            <div className="text-[#E5EBD8]/75 text-[10px] uppercase font-bold">Equivalent Trees Planted</div>
            <div className="text-lg font-black text-[#91A779] font-['Space_Grotesk',sans-serif] mt-0.5">
              {projectedAnnualTrees} Trees
            </div>
            <div className="text-[10px] text-[#E5EBD8]/75">Annual forest absorption</div>
          </div>

          <div className="bg-white/10 p-3 rounded-xl border border-white/10">
            <div className="text-[#E5EBD8]/75 text-[10px] uppercase font-bold">Road Emissions Cancelled</div>
            <div className="text-lg font-black text-white font-['Space_Grotesk',sans-serif] mt-0.5">
              {projectedAnnualMiles} Miles
            </div>
            <div className="text-[10px] text-[#E5EBD8]/75">Combustion vehicle travel equivalent</div>
          </div>
        </div>
      </div>
    </div>
  );
};
