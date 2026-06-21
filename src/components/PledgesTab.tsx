import React, { useState } from 'react';
import { CompactPledge } from '../types';
import { PRESEEDED_PLEDGES } from '../utils';
import { Leaf, Plus, Check, ShieldCheck, HelpCircle, Flame, Car, Apple, ShoppingBag } from 'lucide-react';

interface PledgesTabProps {
  pledges: CompactPledge[];
  onTogglePledge: (pledgeId: string) => void;
}

type FilterCat = 'all' | 'transport' | 'energy' | 'food' | 'consumption';
type FilterDiff = 'all' | 'easy' | 'medium' | 'hard';

export default function PledgesTab({ pledges, onTogglePledge }: PledgesTabProps) {
  const [catFilter, setCatFilter] = useState<FilterCat>('all');
  const [diffFilter, setDiffFilter] = useState<FilterDiff>('all');

  // Filter the pledges based on state
  const filteredPledges = pledges.filter((p) => {
    const matchCat = catFilter === 'all' || p.category === catFilter;
    const matchDiff = diffFilter === 'all' || p.difficulty === diffFilter;
    return matchCat && matchDiff;
  });

  const pledgedCount = pledges.filter((p) => p.pledged).length;
  const totalOffsetKg = pledges.reduce((sum, p) => (p.pledged ? sum + p.co2SavingKgPerYear : sum), 0);

  // Difficulty pill rendering helper
  const getDiffPill = (diff: CompactPledge['difficulty']) => {
    const config = {
      easy: 'bg-emerald-500/10 text-emerald-900 border-emerald-400/20',
      medium: 'bg-amber-500/10 text-amber-900 border-amber-400/20',
      hard: 'bg-rose-500/10 text-rose-900 border-rose-400/20',
    };
    return config[diff] || 'bg-white/20 text-emerald-900';
  };

  // Icon mapping
  const getCategoryIcon = (cat: CompactPledge['category']) => {
    const size = "w-4 h-4";
    if (cat === 'transport') return <Car className={`${size} text-emerald-800`} />;
    if (cat === 'energy') return <Flame className={`${size} text-amber-700`} />;
    if (cat === 'food') return <Apple className={`${size} text-emerald-800`} />;
    return <ShoppingBag className={`${size} text-rose-800`} />;
  };

  return (
    <div className="space-y-6">
      {/* Top statistics summary banner */}
      <div className="glass-card-dark rounded-[32px] p-6 md:p-8 text-white flex flex-col md:flex-row items-baseline md:items-center justify-between gap-6 border border-white/10 shadow-sm">
        <div>
          <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest block mb-1">Sustainable Pledges Center</span>
          <h3 className="text-2xl md:text-3xl font-display font-black leading-tight">Commit to Future Actions</h3>
          <p className="text-xs text-emerald-200/85 mt-1 max-w-xl leading-relaxed font-sans">
            Toggle structural home and lifestyle actions. Carrying out these structural commitments cuts your permanent carbon baseline significantly!
          </p>
        </div>
        <div className="flex gap-4 md:gap-8 items-center bg-white/10 px-6 py-4 rounded-2xl border border-white/10 shrink-0">
          <div className="text-left">
            <span className="text-[10px] text-emerald-300 font-mono block">COMMITTED KEYS</span>
            <span className="text-2xl font-black font-display leading-none">{pledgedCount} Pledges</span>
          </div>
          <div className="border-l border-white/10 pl-4 md:pl-8 text-left">
            <span className="text-[10px] text-emerald-300 font-mono block">ANNUAL CO₂ SAVED</span>
            <span className="text-2xl font-black font-display text-emerald-350 leading-none">
              {(totalOffsetKg).toFixed(0)} KG
            </span>
          </div>
        </div>
      </div>

      {/* Filter Action Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 glass-panel p-4 rounded-2xl border border-white/30 shadow-xs">
        {/* Category Filters */}
        <div role="tablist" aria-label="Category Filters" className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All Fields' },
            { id: 'transport', label: 'Transit' },
            { id: 'energy', label: 'Home Energy' },
            { id: 'food', label: 'Diet & Food' },
            { id: 'consumption', label: 'Shopping' },
          ].map((cat) => (
            <button
              key={cat.id}
              id={`tab-pledge-cat-${cat.id}`}
              role="tab"
              aria-selected={catFilter === cat.id}
              aria-controls="pledge-grid"
              type="button"
              onClick={() => setCatFilter(cat.id as FilterCat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold tracking-wide transition ${
                catFilter === cat.id
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'bg-white/20 text-emerald-900 hover:bg-white/30 hover:text-emerald-950'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Difficulty Filters */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-emerald-900 font-sans">Difficulty :</span>
          <div role="tablist" aria-label="Difficulty Filters" className="flex bg-white/20 p-1 rounded-xl border border-white/30 backdrop-blur-md">
            {[
              { id: 'all', label: 'All' },
              { id: 'easy', label: 'Easy' },
              { id: 'medium', label: 'Medium' },
              { id: 'hard', label: 'Hard' },
            ].map((diff) => (
              <button
                key={diff.id}
                id={`tab-pledge-diff-${diff.id}`}
                role="tab"
                aria-selected={diffFilter === diff.id}
                aria-controls="pledge-grid"
                type="button"
                onClick={() => setDiffFilter(diff.id as FilterDiff)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition ${
                  diffFilter === diff.id
                    ? 'bg-white/70 text-emerald-950 shadow-2xs'
                    : 'text-emerald-900 hover:text-emerald-950'
                }`}
              >
                {diff.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pledge Grid */}
      <div id="pledge-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPledges.length === 0 ? (
          <div className="col-span-full py-16 text-center glass-panel rounded-[32px] border-white/30 bg-white/20 animate-fade-in">
            <ShieldCheck className="w-12 h-12 text-emerald-800/20 mx-auto" aria-hidden="true" />
            <span className="text-sm font-bold text-emerald-950 font-display block mt-3">No matching pledges found</span>
            <p className="text-xs text-emerald-800 mt-1 max-w-xs mx-auto font-sans font-medium">
              Try adjusting your difficulty or category options to unlock high-impact sustainability commitments.
            </p>
          </div>
        ) : (
          filteredPledges.map((pledge) => (
            <div
              key={pledge.id}
              className={`glass-panel rounded-[32px] p-6 border transition flex flex-col justify-between ${
                pledge.pledged
                  ? 'border-emerald-500 bg-white/70 shadow-2xs'
                  : 'border-white/20 hover:border-white/40 bg-white/25 hover:bg-white/35 text-emerald-900'
              }`}
            >
              {/* Header card info */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 bg-white/30 rounded-xl border border-white/30 backdrop-blur-md">
                    {getCategoryIcon(pledge.category)}
                  </div>
                  <div className="flex gap-1">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border leading-none ${getDiffPill(pledge.difficulty)}`}>
                      {pledge.difficulty.toUpperCase()}
                    </span>
                  </div>
                </div>

                <h4 className="text-base font-bold text-emerald-950 font-display leading-tight">{pledge.title}</h4>
                <p className="text-xs text-emerald-900 mt-1 leading-relaxed font-sans font-medium min-h-[50px]">{pledge.description}</p>
              </div>

              {/* Carbon rating and bottom pledges triggers */}
              <div className="mt-5 pt-4 border-t border-white/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-800 font-mono block font-bold">ANNUAL CO₂ SAVED</span>
                  <span className="text-sm font-bold text-emerald-800 font-mono flex items-center gap-0.5">
                    <Leaf className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                    -{pledge.co2SavingKgPerYear} kg / yr
                  </span>
                </div>

                <button
                  type="button"
                  role="checkbox"
                  aria-checked={pledge.pledged}
                  onClick={() => onTogglePledge(pledge.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 leading-none ${
                    pledge.pledged
                      ? 'bg-emerald-800 hover:bg-emerald-900 text-white shadow-xs'
                      : 'bg-white/30 hover:bg-white/50 text-emerald-950 border border-white/40 shadow-2xs'
                  }`}
                >
                  {pledge.pledged ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Pledged
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Commit
                    </>
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
