import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Leaf, Flame, ShieldAlert, Award, Calendar, Goal, TrendingDown } from 'lucide-react';
import { REGIONAL_AVERAGES } from '../utils';

interface OverviewTabProps {
  footprint: {
    transport: number;
    energy: number;
    food: number;
    consumption: number;
    total: number;
  };
  streak: number;
  totalPoints: number;
  habitsCompletedToday: number;
  totalHabitsCount: number;
  pledgedSavingKg: number;
}

export default function OverviewTab({
  footprint,
  streak,
  totalPoints,
  habitsCompletedToday,
  totalHabitsCount,
  pledgedSavingKg,
}: OverviewTabProps) {
  // Comparative bar chart data
  const comparisonData = [
    { name: 'Your Score', Transport: footprint.transport, Energy: footprint.energy, Food: footprint.food, Consumption: footprint.consumption },
    { name: 'Global Target', Transport: 0.5, Energy: 0.6, Food: 0.5, Consumption: 0.4 }, // Approx 2.0 ton limit
    { name: 'Global Avg', Transport: 1.5, Energy: 1.4, Food: 1.1, Consumption: 0.8 }, // 4.8 tons
    { name: 'Europe Avg', Transport: 2.2, Energy: 2.1, Food: 1.4, Consumption: 1.1 }, // 6.8 tons
    { name: 'US Avg', Transport: 5.2, Energy: 4.8, Food: 2.9, Consumption: 2.6 },   // 15.5 tons
  ];

  // Pie chart data for user categoric breakdown
  const pieData = [
    { name: 'Transport', value: footprint.transport, color: '#3b82f6' },
    { name: 'Energy', value: footprint.energy, color: '#eab308' },
    { name: 'Food', value: footprint.food, color: '#10b981' },
    { name: 'Consumption', value: footprint.consumption, color: '#ec4899' },
  ].filter(item => item.value > 0);

  // Determine user rank based on footprint
  const getRank = (score: number) => {
    if (score <= 3.0) return { title: 'Eco Guardian', desc: 'Outstanding climate champion footprint matches global target curves!', bg: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
    if (score <= 6.0) return { title: 'Forest Cadet', desc: 'Conscious effort! Your footprint is safely below western averages.', bg: 'bg-teal-50 text-teal-800 border-teal-200' };
    if (score <= 12.0) return { title: 'Carbon Neutralizer', desc: 'Average impact. Shifting a few habits will create huge differences!', bg: 'bg-blue-50 text-blue-800 border-blue-200' };
    return { title: 'Coal consumer', desc: 'Heavy emission profile. Explore calculators and AI adviser recommendations to begin cuts.', bg: 'bg-rose-50 text-rose-800 border-rose-200' };
  };

  const rank = getRank(footprint.total);

  return (
    <div className="space-y-6">
      {/* Prime Stat Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Footprint Hero */}
        <div id="overview-hero-card" className="glass-panel rounded-[32px] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-emerald-900 uppercase tracking-widest font-bold">Total Carbon Footprint</span>
              <div className="p-2.5 bg-emerald-600/10 text-emerald-700 rounded-xl border border-emerald-500/10">
                <Leaf className="w-5 h-5 animate-pulse" aria-hidden="true" />
              </div>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-display font-black text-emerald-950 tracking-tight">{footprint.total}</span>
              <span className="text-sm text-emerald-800 font-bold">Tons CO₂e/yr</span>
            </div>
            <p className="text-xs text-emerald-905 mt-3 font-sans leading-relaxed">
              Your annual emissions estimate. Global target limit to curve climate change is <span className="font-bold text-emerald-700">2.0 Tons</span>.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-white/45 flex items-center justify-between text-xs font-mono">
            <span className="text-emerald-800 font-bold">Status :</span>
            <span className={`px-2.5 py-1 rounded-full font-sans font-bold text-[10px] uppercase tracking-wide border ${rank.bg}`}>
              {rank.title}
            </span>
          </div>
        </div>

        {/* Gamified Habit Streak Card */}
        <div id="overview-streak-card" className="glass-panel rounded-[32px] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-emerald-900 uppercase tracking-widest font-bold">Sustainable Habits</span>
              <div className="p-2.5 bg-amber-500/10 text-amber-700 rounded-xl border border-amber-500/10">
                <Flame className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-display font-black text-amber-700 tracking-tight">{streak}</span>
                <span className="text-xs text-amber-900 font-bold">day streak</span>
              </div>
              <div className="border-l border-white/40 pl-4 py-1">
                <div className="text-xs text-emerald-950 flex items-center gap-1.5 font-bold">
                  <Award className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>{totalPoints} pts</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-emerald-955 mt-4 leading-relaxed font-sans">
              Today: <span className="font-bold text-emerald-950">{habitsCompletedToday} / {totalHabitsCount}</span> sustainable habits checked. Multiplier activates after 3 days!
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-white/45 flex items-center gap-2 text-xs text-emerald-800 font-mono font-bold">
            <Calendar className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            <span>Consistency trains long-term muscle.</span>
          </div>
        </div>

        {/* Pledge Target Card */}
        <div id="overview-pledge-card" className="glass-panel rounded-[32px] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-emerald-900 uppercase tracking-widest font-bold">Pledged Reductions</span>
              <div className="p-2.5 bg-sky-500/10 text-sky-700 rounded-xl border border-sky-500/10">
                <TrendingDown className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-display font-black text-sky-700 tracking-tight">{(pledgedSavingKg / 1000).toFixed(2)}</span>
              <span className="text-xs text-sky-900 font-bold">Tons / yr Pledges</span>
            </div>
            <p className="text-xs text-emerald-955 mt-3 font-sans leading-relaxed">
              Potential emissions wiped out annually if you carry out your active commitments.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-white/45 flex items-center gap-2 text-xs text-emerald-800 font-mono font-bold">
            <Goal className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            <span>Active commitments in Pledges Hub.</span>
          </div>
        </div>
      </div>

      {/* Warning/Alert badge if footprint is too high */}
      {footprint.total > 12 && (
        <div className="bg-rose-50/70 backdrop-blur-md border border-rose-200/50 rounded-2xl p-4 flex items-start gap-4">
          <ShieldAlert className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-rose-950 font-sans">Elevated Carbon Footprint Detected</h4>
            <p className="text-xs text-rose-900 leading-relaxed font-sans mt-0.5">
              Your carbon footprint is currently higher than standard regional bounds. Shift slide settings in the calculator to test changes, and use the AI Advisor for an immediate relief roadmap.
            </p>
          </div>
        </div>
      )}

      {/* Interactive Visualizations - Comparative & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Comparative Stacked Bar Chart */}
        <div className="glass-panel rounded-[32px] p-6 shadow-xs lg:col-span-8 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-emerald-950 font-display">Target Comparisons (CO₂e Tons per Year)</h3>
            <p className="text-xs text-emerald-800/60 mt-0.5 font-sans font-bold">Compare your breakdown to global ideals and standard countries.</p>
          </div>
          <div className="h-72 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparisonData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.4)" />
                <XAxis dataKey="name" stroke="#047857" fontSize={11} tickLine={false} />
                <YAxis stroke="#047857" fontSize={11} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(16px)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.5)', fontFamily: 'sans-serif', fontSize: '11px', color: '#064e3b' }}
                  cursor={{ fill: 'rgba(255, 255, 255, 0.2)' }}
                />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', marginTop: '10px', color: '#064e3b' }} />
                <Bar dataKey="Transport" stackId="co2" fill="#3b82f6" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Energy" stackId="co2" fill="#eab308" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Food" stackId="co2" fill="#10b981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Consumption" stackId="co2" fill="#ec4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Category Donut Pie Chart */}
        <div className="glass-panel rounded-[32px] p-6 shadow-xs lg:col-span-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-emerald-950 font-display">Emissions Breakdown</h3>
            <p className="text-xs text-emerald-800 mt-0.5 font-sans font-bold">Percentage impact by lifestyle sector.</p>
          </div>
          {pieData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10">
              <Leaf className="w-12 h-12 text-emerald-900/30 animate-bounce" aria-hidden="true" />
              <p className="text-xs text-emerald-800 mt-2 font-mono font-bold">No carbon points computed yet</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center py-4">
              <div className="h-44 w-44 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[10px] text-emerald-800 font-mono font-bold leading-none">TOTAL</span>
                  <span className="text-xl font-black font-display text-emerald-950 mt-1 leading-none">{footprint.total}t</span>
                </div>
              </div>
              
              {/* Pie legend with precise percentages */}
              <div className="w-full space-y-2 mt-4 text-xs font-sans">
                {pieData.map((item, index) => {
                  const pct = ((item.value / footprint.total) * 100).toFixed(0);
                  return (
                    <div key={index} className="flex items-center justify-between bg-white/35 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/20">
                      <div className="flex items-center gap-1.5 text-emerald-900 font-bold">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span>{item.name}</span>
                      </div>
                      <span className="font-bold text-emerald-950 font-mono">{pct}% ({item.value}t)</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
