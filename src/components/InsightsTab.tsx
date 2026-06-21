import React, { useState, useEffect } from 'react';
import { PersonalizedEcoInsights } from '../types';
import { Leaf, Award, Compass, Sparkles, Send, RefreshCw, Car, Flame, Apple, ShoppingBag, AlertTriangle, ExternalLink } from 'lucide-react';

interface InsightsTabProps {
  footprint: {
    transport: number;
    energy: number;
    food: number;
    consumption: number;
    total: number;
  };
  currentHabits: string[];
  pledgedIds: string[];
}

// Exemplary cache sample to represent standard, rich eco-advisory insights if the user lacks the actual secret API key.
const PRECACHED_SAMPLE_INSIGHTS: PersonalizedEcoInsights = {
  co2ScoreAnalysis: "Your carbon footprint breakdown displays a conscious effort, yet transport and electricity usage continue to represent larger segments of your annual impact profile. At substantial levels above the global 2.0-ton climate curb baseline, shifting target habits can shave over 3.4 metric tons of greenhouse gas emissions within sixty days.",
  transportAdvice: "Driving a pure combustion vehicle is a primary thermal release block. Consider carpooling with associates twice weekly or substituting short inner-city transit hops with direct walking. This shaves transport loads by up to forty percent automatically.",
  energyAdvice: "Your home utility profile registers typical baseline grid reliance. Since coal is frequently burned for public power, washing home laundry strict cold-water and adopting standby power sweeps cuts home energy footprints by 350kg CO2e annually.",
  foodAdvice: "Omnivorous eating profiles display notable emissions from enteric livestock farming. Committing to plant-centric meals just on Mondays, and managing regional farm sourcing, saves considerable food-supply offsets.",
  consumptionAdvice: "Fast fashion apparel and gadget replacements carry significant overhead. By opting for thrift shops, choosing circular hardware repair instead of retail shopping, you bypass substantial initial manufacturing demands.",
  tailoredActions: [
    {
      title: "Launch a 'Standby Audit' Sunday",
      description: "Unplug idle smart appliances, screen adaptors, and kitchen microwaves when leaving. Shaves phantom grid loads.",
      category: 'energy',
      estimatedSavingsKgYear: 85,
      priority: 'high'
    },
    {
      title: "Switch to Cold-Water Laundry Settings",
      description: "Adjust temperature washing cycles down to 60°F or passive cold. Cuts continuous water-heating grid strain.",
      category: 'energy',
      estimatedSavingsKgYear: 180,
      priority: 'medium'
    },
    {
      title: "Plan two 'Local Only' grocery carts",
      description: "Source veggies, cereal, and cheese exclusively from farms within 100 miles. Cuts distribution food miles.",
      category: 'food',
      estimatedSavingsKgYear: 120,
      priority: 'low'
    }
  ],
  motivationalEcoMantra: "True restoration comes not from a single hero doing zero-carbon perfectly, but millions of souls doing it imperfectly!"
};

const LOADING_STEPS = [
  "Formulating customized environmental vectors...",
  "Analyzing regional transport fuel factors...",
  "Averaging agricultural greenhouse grids...",
  "Evaluating circular lifestyle footprints...",
  "Weaving personalized sustainability roadmaps..."
];

export default function InsightsTab({ footprint, currentHabits, pledgedIds }: InsightsTabProps) {
  const [insights, setInsights] = useState<PersonalizedEcoInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [selectedSubTab, setSelectedSubTab] = useState<'co2' | 'transport' | 'energy' | 'food' | 'consumption'>('co2');

  // Loop loading phrases for smooth visual feedback
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStepIdx((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 1500);
    } else {
      setLoadingStepIdx(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const fetchInsights = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          footprint,
          currentHabits,
          pledgesCompleted: pledgedIds,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || 'Server returned an error status during evaluation.');
      }

      const parsed = await response.json();
      setInsights(parsed);
    } catch (err: any) {
      console.warn('Real-time insights generation offline or missing credentials. Reverting to static prototype sample models.', err);
      // Give a helpful error warning in logs and show precached sample
      setErrorMsg(err.message || 'Gemini API not fully set up.');
      setInsights(PRECACHED_SAMPLE_INSIGHTS);
    } finally {
      setLoading(false);
    }
  };

  // Trigger load on tab entry if empty
  useEffect(() => {
    if (!insights) {
      fetchInsights();
    }
  }, []);

  const getCatColor = (cat: string) => {
    const table: Record<string, string> = {
      transport: 'bg-blue-100 text-blue-800',
      energy: 'bg-amber-100 text-amber-800',
      food: 'bg-emerald-100 text-emerald-800',
      consumption: 'bg-pink-100 text-pink-800'
    };
    return table[cat] || 'bg-slate-100 text-slate-800';
  };

  return (
    <div className="space-y-6">
      
      {/* Missing Gemini Key Alert Banner (Non-disrupting mock fallback warning) */}
      {errorMsg && errorMsg.includes('GEMINI_API_KEY') && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <span className="text-sm font-bold text-amber-900 block font-display">Personalized AI Advisor running in Demo Mode</span>
              <p className="text-xs text-amber-700 mt-0.5 leading-relaxed font-sans max-w-xl">
                The Gemini AI Engine is currently displaying pre-cached high-fidelity reports. To activate live server queries, configure your own <span className="font-semibold select-all font-mono">GEMINI_API_KEY</span> inside the <span className="font-semibold">Settings &gt; Secrets</span> panel.
              </p>
            </div>
          </div>
          <button
            onClick={fetchInsights}
            className="text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold px-4 py-2 rounded-xl shrink-0 transition"
          >
            Try Refreshing Connection
          </button>
        </div>
      )}
      {/* Main Core Loading Panel */}
      {loading ? (
        <div className="glass-panel rounded-[32px] border border-white/30 p-12 text-center min-h-[400px] flex flex-col justify-center items-center space-y-6 animate-pulse">
          <div className="p-4 bg-white/40 text-emerald-800 rounded-full animate-bounce">
            <Leaf className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-black text-emerald-950 font-display">Consulting eco-advisor...</h3>
            <p className="text-xs text-emerald-800/60 font-mono italic max-w-xs mx-auto font-bold">
              {LOADING_STEPS[loadingStepIdx]}
            </p>
          </div>
          <div className="h-1.5 w-32 bg-emerald-900/10 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-emerald-700 rounded-full animate-infinite-loading" style={{ width: '40%' }} />
          </div>
        </div>
      ) : insights ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
          
          {/* Main advice view panel (8 columns) */}
          <div className="glass-panel rounded-[32px] lg:col-span-8 overflow-hidden shadow-xs">
            {/* Custom Horizontal Toggles for Category Advice */}
            <div role="tablist" aria-label="Advisor Categories" className="flex border-b border-white/30 bg-white/20 p-2 gap-1 overflow-x-auto select-none">
              {[
                { id: 'co2', label: 'Emissions Analysis', icon: <Compass className="w-4 h-4" /> },
                { id: 'transport', label: 'Travel Guidance', icon: <Car className="w-4 h-4" /> },
                { id: 'energy', label: 'Power Reduction', icon: <Flame className="w-4 h-4" /> },
                { id: 'food', label: 'Dietary Offsets', icon: <Apple className="w-4 h-4" /> },
                { id: 'consumption', label: 'Circular Shopping', icon: <ShoppingBag className="w-4 h-4" /> },
              ].map((sub) => (
                <button
                  key={sub.id}
                  id={`tab-insight-${sub.id}`}
                  role="tab"
                  aria-selected={selectedSubTab === sub.id}
                  aria-controls={`panel-insight-${sub.id}`}
                  onClick={() => setSelectedSubTab(sub.id as any)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 rounded-2xl text-xs font-bold whitespace-nowrap transition ${
                    selectedSubTab === sub.id
                      ? 'bg-white/70 text-emerald-950 border border-white/40 shadow-xs'
                      : 'text-emerald-900 hover:bg-white/30 hover:text-emerald-950'
                  }`}
                >
                  {sub.icon}
                  <span>{sub.label}</span>
                </button>
              ))}
            </div>

            {/* Custom advisory sub panel screens */}
            <div className="p-6 sm:p-8 min-h-[300px]">
              {selectedSubTab === 'co2' && (
                <div id="panel-insight-co2" role="tabpanel" aria-labelledby="tab-insight-co2" className="space-y-4 animate-fade-in text-emerald-950">
                  <span className="text-[10px] font-mono text-emerald-800 uppercase tracking-widest font-bold block">Carbon Profile Report</span>
                  <p className="text-sm text-emerald-950 leading-relaxed font-sans font-semibold bg-white/40 p-5 rounded-2xl border border-white/40 shadow-2xs">
                    {insights.co2ScoreAnalysis}
                  </p>
                  <p className="text-xs text-emerald-800 leading-relaxed pt-2 font-medium">
                    This evaluation factors your actual transport miles, flights, electrical appliance draw, home fuel types, and diet segments relative to global threshold constants.
                  </p>
                </div>
              )}

              {selectedSubTab === 'transport' && (
                <div id="panel-insight-transport" role="tabpanel" aria-labelledby="tab-insight-transport" className="space-y-4 animate-fade-in text-emerald-950">
                  <span className="text-[10px] font-mono text-blue-800 uppercase tracking-widest font-bold block">Travel Optimization advice</span>
                  <div className="flex items-center gap-3 bg-blue-500/10 px-4 py-3 rounded-2xl border border-blue-400/20">
                    <Car className="w-5 h-5 text-blue-900 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-bold text-blue-950 font-display">Commute Smart</span>
                  </div>
                  <p className="text-xs text-emerald-950 leading-relaxed font-sans whitespace-pre-line bg-white/40 p-5 rounded-2xl border border-white/40 shadow-2xs font-semibold">
                    {insights.transportAdvice}
                  </p>
                </div>
              )}

              {selectedSubTab === 'energy' && (
                <div id="panel-insight-energy" role="tabpanel" aria-labelledby="tab-insight-energy" className="space-y-4 animate-fade-in text-emerald-950">
                  <span className="text-[10px] font-mono text-amber-800 uppercase tracking-widest font-bold block">Home power optimization</span>
                  <div className="flex items-center gap-3 bg-amber-500/10 px-4 py-3 rounded-2xl border border-amber-400/20">
                    <Flame className="w-5 h-5 text-amber-900 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-bold text-amber-950 font-display">Appliance power sweeps</span>
                  </div>
                  <p className="text-xs text-emerald-950 leading-relaxed font-sans whitespace-pre-line bg-white/40 p-5 rounded-2xl border border-white/40 shadow-2xs font-semibold">
                    {insights.energyAdvice}
                  </p>
                </div>
              )}

              {selectedSubTab === 'food' && (
                <div id="panel-insight-food" role="tabpanel" aria-labelledby="tab-insight-food" className="space-y-4 animate-fade-in text-emerald-950">
                  <span className="text-[10px] font-mono text-emerald-800 uppercase tracking-widest font-bold block">Agricultural offset tips</span>
                  <div className="flex items-center gap-3 bg-emerald-500/15 px-4 py-3 rounded-2xl border border-emerald-400/20">
                    <Apple className="w-5 h-5 text-emerald-900 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-bold text-emerald-950 font-display">Dietary Adjustments</span>
                  </div>
                  <p className="text-xs text-emerald-950 leading-relaxed font-sans whitespace-pre-line bg-white/40 p-5 rounded-2xl border border-white/40 shadow-2xs font-semibold">
                    {insights.foodAdvice}
                  </p>
                </div>
              )}

              {selectedSubTab === 'consumption' && (
                <div id="panel-insight-consumption" role="tabpanel" aria-labelledby="tab-insight-consumption" className="space-y-4 animate-fade-in text-emerald-950">
                  <span className="text-[10px] font-mono text-pink-800 uppercase tracking-widest font-bold block">Circular Lifestyle advice</span>
                  <div className="flex items-center gap-3 bg-pink-500/10 px-4 py-3 rounded-2xl border border-pink-400/20">
                    <ShoppingBag className="w-5 h-5 text-pink-900 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-bold text-pink-950 font-display">Conscious Spending</span>
                  </div>
                  <p className="text-xs text-emerald-950 leading-relaxed font-sans whitespace-pre-line bg-white/40 p-5 rounded-2xl border border-white/40 shadow-2xs font-semibold">
                    {insights.consumptionAdvice}
                  </p>
                </div>
              )}
            </div>

            {/* Closing banner with tailored mantra */}
            <div className="bg-white/20 px-6 py-4 flex flex-col sm:flex-row items-center justify-between border-t border-white/30 gap-4">
              <span className="text-[10px] font-bold text-emerald-800/60 font-mono tracking-wider text-center sm:text-left">
                🍀 ADVISOR MANTRA :
              </span>
              <span className="text-xs italic font-bold text-emerald-900 font-display text-center sm:text-right max-w-md">
                "{insights.motivationalEcoMantra}"
              </span>
            </div>
          </div>

          {/* Specialized tailored actions suggested by AI (4 columns) */}
          <div className="lg:col-span-4 space-y-6 animate-fade-in">
            <div className="glass-card-dark text-white rounded-[32px] p-6 shadow-md border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-mono tracking-widest text-[#10b981] uppercase font-bold">Suggested by AI</span>
                <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
              </div>
              <h4 className="text-lg font-bold font-display leading-tight">Tailored Carbon Offsets</h4>
              <p className="text-xs text-emerald-300/80 mt-1 font-sans">
                Specific activities curated from your distinct carbon profile matrix.
              </p>

              {/* Tailored Action Cards */}
              <div className="mt-6 space-y-4">
                {insights.tailoredActions.map((act, index) => (
                  <div key={index} className="bg-white/10 p-4 rounded-2xl border border-white/10 flex flex-col justify-between hover:border-white/20 transition">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[9px] font-black font-mono px-2 py-0.5 rounded-full bg-white/10 text-emerald-300">
                          {act.category.toUpperCase()}
                        </span>
                        <span className={`text-[9px] font-black font-mono ${act.priority === 'high' ? 'text-rose-450 font-bold' : act.priority === 'medium' ? 'text-amber-450 font-bold' : 'text-emerald-400'}`}>
                          {act.priority.toUpperCase()} PRIORITY
                        </span>
                      </div>
                      <span className="text-xs font-bold leading-snug block text-white font-sans">{act.title}</span>
                      <p className="text-[11px] text-emerald-100/70 mt-1 font-sans leading-relaxed font-medium">{act.description}</p>
                    </div>

                    <div className="mt-3.5 pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-emerald-200">
                      <span>EST. SAVINGS</span>
                      <span className="font-bold text-[#10b981]">-{act.estimatedSavingsKgYear} kg/yr</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Retry / Regenerate Trigger */}
              <button
                type="button"
                onClick={fetchInsights}
                className="w-full mt-6 py-2.5 border border-white/20 hover:border-white/40 hover:bg-white/5 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Regenerate AI Roadmap
              </button>
            </div>
          </div>

        </div>
      ) : null}

    </div>
  );
}
