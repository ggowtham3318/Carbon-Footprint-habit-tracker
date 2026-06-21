import React, { useState } from 'react';
import { EcoHabit, DailyHabitLog } from '../types';
import { ECO_HABITS } from '../utils';
import { CheckCircle2, Circle, Flame, Award, Leaf, Calendar, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

interface HabitsTabProps {
  logs: DailyHabitLog[];
  onToggleHabit: (date: string, habitId: string) => void;
  streak: number;
}

export default function HabitsTab({ logs, onToggleHabit, streak }: HabitsTabProps) {
  // Generate date strings for the past 7 days (including today)
  const getPast7Days = () => {
    const arr = [];
    const daysName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const date = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${date}`;
      const dayLabel = daysName[d.getDay()];
      const dayNum = d.getDate();
      arr.push({ dateStr, dayLabel, dayNum, fullDate: d });
    }
    return arr;
  };

  const pastDays = getPast7Days();
  const [selectedDate, setSelectedDate] = useState<string>(pastDays[6].dateStr); // Default to today

  // Find checked habit IDs for the selected date
  const selectedDayLog = logs.find((l) => l.date === selectedDate);
  const checkedIds = selectedDayLog ? selectedDayLog.completedHabitIds : [];

  // Calculate stats for selected date
  const totalChecked = checkedIds.length;
  const currentSavedGrams = ECO_HABITS.reduce((sum, h) => {
    if (checkedIds.includes(h.id)) return sum + h.co2SavingGrams;
    return sum;
  }, 0);

  const currentPoints = ECO_HABITS.reduce((sum, h) => {
    if (checkedIds.includes(h.id)) return sum + h.points;
    return sum;
  }, 0);

  // Quick formatter for descriptive titles
  const formatDateLabel = (dateStr: string) => {
    const todayStr = pastDays[6].dateStr;
    const yestStr = pastDays[5].dateStr;
    if (dateStr === todayStr) return 'Today';
    if (dateStr === yestStr) return 'Yesterday';
    const parsed = new Date(dateStr + 'T00:00:00');
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'long' });
  };

  // Check if a specific past date has logs
  const isLogged = (dateStr: string) => {
    const log = logs.find((l) => l.date === dateStr);
    return log && log.completedHabitIds.length > 0;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* 7-Day Slider and Habit Checklist (8 columns) */}
      <div className="glass-panel rounded-[32px] lg:col-span-8 p-6 sm:p-8 space-y-6 shadow-xs">
        
        {/* Calendar Bar */}
        <div>
          <h3 className="text-xs font-mono text-emerald-800 uppercase tracking-widest mb-3 font-bold">Commitment Timeline</h3>
          <div role="tablist" aria-label="Commitment Timeline" className="flex justify-between gap-1 bg-white/20 p-1.5 rounded-2xl border border-white/30 backdrop-blur-md">
            {pastDays.map((day) => {
              const active = selectedDate === day.dateStr;
              const hasLog = isLogged(day.dateStr);
              return (
                <button
                  key={day.dateStr}
                  id={`tab-day-${day.dateStr}`}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setSelectedDate(day.dateStr)}
                  className={`flex-1 flex flex-col items-center py-2.5 rounded-xl transition ${
                    active
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'hover:bg-white/30 text-emerald-950/70'
                  }`}
                >
                  <span className={`text-[10px] font-mono leading-none ${active ? 'text-emerald-100' : 'text-emerald-800'}`}>
                    {day.dayLabel}
                  </span>
                  <span className="text-sm font-black font-display mt-1 leading-none">{day.dayNum}</span>
                  {hasLog && (
                    <span className={`w-1.5 h-1.5 rounded-full mt-1.5 ${active ? 'bg-emerald-400' : 'bg-emerald-600'}`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Status Bar */}
        <div className="flex items-center justify-between border-b border-white/30 pb-4">
          <div>
            <h4 className="text-lg font-black text-emerald-950 font-display">
              {formatDateLabel(selectedDate)}
            </h4>
            <p className="text-xs text-emerald-800 font-sans mt-0.5">
              Log daily sustainable choices to see immediate savings accumulators.
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-emerald-805 font-mono tracking-wider">HABITS LOGGED</span>
            <span className="text-lg font-black font-mono text-emerald-950 block">
              {totalChecked} / {ECO_HABITS.length}
            </span>
          </div>
        </div>

        {/* Eco Habits Checklist Grid */}
        <div className="space-y-3">
          {ECO_HABITS.map((habit) => {
            const checked = checkedIds.includes(habit.id);
            const categoryMeta = {
              transport: { bg: 'bg-blue-500/10 text-blue-900 border border-blue-400/20', label: 'Transit' },
              energy: { bg: 'bg-amber-500/10 text-amber-900 border border-amber-400/20', label: 'Home Energy' },
              food: { bg: 'bg-emerald-500/10 text-emerald-900 border border-emerald-400/20', label: 'Food Intake' },
              consumption: { bg: 'bg-pink-500/10 text-pink-900 border border-pink-400/20', label: 'Consumption' },
            };
            const meta = categoryMeta[habit.category] || { bg: 'bg-white/20 text-emerald-900', label: 'Eco' };

            return (
              <button
                key={habit.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onToggleHabit(selectedDate, habit.id)}
                className={`w-full p-4 rounded-2xl border text-left flex items-start gap-4 transition group ${
                  checked
                    ? 'border-emerald-500/40 bg-white/70 shadow-2xs'
                    : 'border-white/25 hover:border-white/50 bg-white/25 hover:bg-white/35 text-emerald-900'
                }`}
              >
                {/* Custom Checkbox Icon */}
                <div className="mt-0.5 self-start transition-transform group-hover:scale-105">
                  {checked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 fill-emerald-100" />
                  ) : (
                    <Circle className="w-5 h-5 text-emerald-800/30 group-hover:text-emerald-800/50" />
                  )}
                </div>

                {/* Habit details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-emerald-950 group-hover:text-emerald-950 transition leading-tight">
                      {habit.title}
                    </span>
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full tracking-wide ${meta.bg}`}>
                      {meta.label}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-900 mt-1 leading-relaxed font-sans block max-w-xl font-medium">
                    {habit.description}
                  </p>
                  
                  {/* Values offsets */}
                  <div className="flex items-center gap-3 mt-2.5 text-[10px] font-mono font-bold text-emerald-800">
                    <span className="flex items-center gap-1">
                      <Leaf className="w-3 h-3 text-emerald-700" />
                      Saves {habit.co2SavingGrams}g CO₂e
                    </span>
                    <span className="border-l border-white/40 h-2.5" />
                    <span className="flex items-center gap-1 text-amber-700">
                      <Award className="w-3 h-3 text-amber-600" />
                      +{habit.points} Points
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gamification, Streak & Progress Wheel (4 columns) */}
      <div className="lg:col-span-4 space-y-6">
        {/* Daily Carbon Savings Metric */}
        <div className="glass-card-dark text-white rounded-[32px] p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-mono tracking-widest text-[#10b981] uppercase font-bold">Carbon Saved today</span>
            <Sparkles className="w-4 h-4 text-emerald-300 animate-pulse" />
          </div>
          
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-display font-black text-white leading-none">
              {(currentSavedGrams / 1000).toFixed(2)}
            </span>
            <span className="text-xs text-emerald-300 font-bold font-mono">KG CO₂E</span>
          </div>
          <p className="text-xs text-emerald-200/80 mt-2 font-sans mb-4">
            Emissions directly avoided based on your completed checks for this calendar date.
          </p>

          <div className="bg-white/10 rounded-2xl p-4 border border-white/10 flex items-center justify-between text-xs">
            <span className="text-emerald-300 flex items-center gap-1 font-bold">
              <Award className="w-4 h-4 text-emerald-400" />
              Earned {currentPoints} Points
            </span>
          </div>
        </div>

        {/* Active Streak Multiplier Card */}
        <div className="glass-panel rounded-[32px] p-6 shadow-xs space-y-4 text-emerald-950">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-emerald-800/60 uppercase tracking-widest font-bold">Consistency Engine</span>
            <Flame className={`w-5 h-5 ${streak >= 3 ? 'text-amber-500 animate-bounce' : 'text-emerald-800/30'}`} />
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-display font-black text-emerald-950 tracking-tight">{streak} Days</span>
            <span className="text-xs text-emerald-800/60 font-bold">active streak</span>
          </div>

          <div className="space-y-2">
            {/* Simple progress metric */}
            <div className="h-1.5 w-full bg-emerald-900/10 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-300 ${streak >= 3 ? 'bg-amber-500' : 'bg-emerald-700'}`} 
                style={{ width: `${Math.min(100, (streak / 7) * 100)}%` }} 
                id="streak-progress-bar"
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono font-bold text-emerald-800/60">
              <span>Goal: 7 days</span>
              <span>Multiplier: {streak >= 3 ? 'x1.5 Active!' : 'x1.0'}</span>
            </div>
          </div>

          <p className="text-[11px] text-emerald-900/75 leading-relaxed font-sans pt-1 font-medium">
            Multipliers of <span className="font-bold text-emerald-950">1.5x</span> apply to all points after 3 consecutive days of logging. Keep the flame glowing by selecting at least one eco action!
          </p>
        </div>
      </div>
    </div>
  );
}
