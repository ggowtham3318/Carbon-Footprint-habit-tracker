import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Leaf,
  Award,
  Calendar,
  Goal,
  Compass,
  Menu,
  X,
  TrendingDown,
  Info,
  ChevronRight,
} from 'lucide-react';
import { CarbonFootprintData, DailyHabitLog, CompactPledge } from './types';
import {
  DEFAULT_FOOTPRINT_DATA,
  ECO_HABITS,
  PRESEEDED_PLEDGES,
  calculateCarbonFootprint,
} from './utils';

// Import our modular sub-tabs
import OverviewTab from './components/OverviewTab';
import CalculatorTab from './components/CalculatorTab';
import HabitsTab from './components/HabitsTab';
import PledgesTab from './components/PledgesTab';
import InsightsTab from './components/InsightsTab';

export default function App() {
  // Navigation tabs State
  const [activeTab, setActiveTab] = useState<'overview' | 'calculator' | 'habits' | 'pledges' | 'insights'>('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Initialize Footprint Form State from LocalStorage
  const [footprint, setFootprint] = useState<CarbonFootprintData>(() => {
    const cached = localStorage.getItem('ecoprint_footprint');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error('Error parsing carbon cached stats, clearing...');
      }
    }
    return DEFAULT_FOOTPRINT_DATA;
  });

  // Daily Logging State from LocalStorage
  const [logs, setLogs] = useState<DailyHabitLog[]>(() => {
    const cached = localStorage.getItem('ecoprint_logs');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error('Error parsing logged actions, clearing...');
      }
    }
    return [];
  });

  // Long-Term Pledges State from LocalStorage
  const [pledges, setPledges] = useState<CompactPledge[]>(() => {
    const cached = localStorage.getItem('ecoprint_pledges');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error('Error parsing pledges registry, clearing...');
      }
    }
    return PRESEEDED_PLEDGES;
  });

  // Persists states automatically inside LocalStorage
  useEffect(() => {
    localStorage.setItem('ecoprint_footprint', JSON.stringify(footprint));
  }, [footprint]);

  useEffect(() => {
    localStorage.setItem('ecoprint_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('ecoprint_pledges', JSON.stringify(pledges));
  }, [pledges]);

  // RESET All states to original averages
  const handleResetSimulator = () => {
    if (window.confirm('Are you sure you want to reset all tracking entries back to regional standard baselines?')) {
      setFootprint(DEFAULT_FOOTPRINT_DATA);
      setLogs([]);
      setPledges(PRESEEDED_PLEDGES);
      setActiveTab('overview');
    }
  };

  // Safe toggler for eco actions checklists
  const handleToggleHabit = (dateStr: string, habitId: string) => {
    setLogs((prevLogs) => {
      const existingLogIdx = prevLogs.findIndex((l) => l.date === dateStr);

      if (existingLogIdx > -1) {
        // Log exists, modify entries list
        const logToEdit = prevLogs[existingLogIdx];
        const alreadyChecked = logToEdit.completedHabitIds.includes(habitId);
        
        let newIds = [];
        if (alreadyChecked) {
          newIds = logToEdit.completedHabitIds.filter((id) => id !== habitId);
        } else {
          newIds = [...logToEdit.completedHabitIds, habitId];
        }

        const updated = [...prevLogs];
        updated[existingLogIdx] = {
          ...logToEdit,
          completedHabitIds: newIds,
        };
        return updated;
      } else {
        // No log found for this date, initiate first array entry
        return [...prevLogs, { date: dateStr, completedHabitIds: [habitId] }];
      }
    });
  };

  // Pledge commitment switch
  const handleTogglePledge = (pledgeId: string) => {
    setPledges((prevPledges) =>
      prevPledges.map((p) => (p.id === pledgeId ? { ...p, pledged: !p.pledged } : p))
    );
  };

  // consecutive streak helper
  const calculateStreak = () => {
    if (logs.length === 0) return 0;

    const loggedDates = new Set(
      logs.filter((l) => l.completedHabitIds.length > 0).map((l) => l.date)
    );

    const format = (d: Date) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const date = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${date}`;
    };

    let tempStreak = 0;
    const checkDate = new Date();

    const todayStr = format(checkDate);
    const yest = new Date();
    yest.setDate(yest.getDate() - 1);
    const yesterdayStr = format(yest);

    if (!loggedDates.has(todayStr) && !loggedDates.has(yesterdayStr)) {
      return 0;
    }

    let currentCheck = loggedDates.has(todayStr) ? checkDate : yest;
    while (true) {
      const dateStr = format(currentCheck);
      if (loggedDates.has(dateStr)) {
        tempStreak++;
        currentCheck.setDate(currentCheck.getDate() - 1);
      } else {
        break;
      }
    }
    return tempStreak;
  };

  const currentStreak = calculateStreak();

  // Gamification Scores Formula
  const computeRunningPointsSum = () => {
    const streakDays = currentStreak;
    const multiplier = streakDays >= 3 ? 1.5 : 1.0;

    let habitSum = logs.reduce((total, dLog) => {
      const dayGains = dLog.completedHabitIds.reduce((s, id) => {
        const match = ECO_HABITS.find((h) => h.id === id);
        return s + (match ? match.points : 0);
      }, 0);
      return total + dayGains;
    }, 0);

    // Multiply streak
    habitSum = Math.round(habitSum * multiplier);

    // Add milestones for pledges commitments (each active pledge provides +100 bonus pts)
    const activePledgeBonus = pledges.filter((p) => p.pledged).length * 100;

    return habitSum + activePledgeBonus;
  };

  const totalPoints = computeRunningPointsSum();

  // Determine current footprint calculation
  const computedFootprintBreakdown = calculateCarbonFootprint(footprint);

  // Aggregate active pledges potential savings
  const pledgedSavingsKgAnnual = pledges.reduce(
    (total, p) => (p.pledged ? total + p.co2SavingKgPerYear : total),
    0
  );

  // Check today's progress completion
  const getTodayDateStr = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const u = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${u}`;
  };

  const todayStr = getTodayDateStr();
  const todayLog = logs.find((l) => l.date === todayStr);
  const habitsCheckedCountToday = todayLog ? todayLog.completedHabitIds.length : 0;

  // Render navigation links dynamically
  const menuOptions = [
    { id: 'overview', label: 'Dashboard', icon: <Compass className="w-4 h-4" /> },
    { id: 'calculator', label: 'Emissions Calculator', icon: <Goal className="w-4 h-4" /> },
    { id: 'habits', label: 'Habit Logger', icon: <Calendar className="w-4 h-4" /> },
    { id: 'pledges', label: 'Pledges Hub', icon: <TrendingDown className="w-4 h-4" /> },
    { id: 'insights', label: 'Gemini AI Advisor', icon: <Leaf className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#e8f5e9] text-emerald-950 flex flex-col font-sans relative overflow-hidden pb-12">
      {/* Background Mesh Orbs */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-400 rounded-full blur-[120px] opacity-35 pointer-events-none"></div>
      <div className="absolute top-1/3 -right-24 w-80 h-80 bg-sky-400 rounded-full blur-[120px] opacity-25 pointer-events-none"></div>
      <div className="absolute -bottom-24 left-1/3 w-96 h-96 bg-lime-300 rounded-full blur-[120px] opacity-35 pointer-events-none"></div>
      
      {/* Absolute Header Navigation */}
      <header className="relative z-10 mt-6 mx-4 sm:mx-6 lg:mx-8 max-w-7xl lg:mx-auto bg-white/40 backdrop-blur-2xl border border-white/40 rounded-3xl shadow-sm">
        <div className="px-6 h-20 flex items-center justify-between">
          
          {/* Logo element */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-600 rounded-xl text-white shadow-lg shadow-emerald-950/20">
              <Leaf className="w-5 h-5 animate-spin-slow" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-emerald-950 font-display tracking-tight leading-none block">EcoPrint</h1>
              <span className="text-[10px] text-emerald-800 font-mono tracking-wider font-semibold uppercase leading-none block mt-1">Sustainable Future</span>
            </div>
          </div>

          {/* Desktop Tab links */}
          <nav role="tablist" aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1.5 bg-white/30 backdrop-blur-md p-1 rounded-2xl border border-white/20">
            {menuOptions.map((opt) => (
              <button
                key={opt.id}
                id={`tab-${opt.id}`}
                role="tab"
                aria-selected={activeTab === opt.id}
                aria-controls={`panel-${opt.id}`}
                onClick={() => setActiveTab(opt.id as any)}
                className={`flex items-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-bold tracking-wide transition ${
                  activeTab === opt.id
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-emerald-900 hover:text-emerald-950 hover:bg-white/40'
                }`}
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </nav>

          {/* Points display helper */}
          <div className="hidden sm:flex items-center gap-3 bg-emerald-800/15 backdrop-blur-md px-4 py-2 rounded-2xl border border-emerald-500/20">
            <Award className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            <span className="text-xs font-bold text-emerald-900 font-mono">{totalPoints} ECO POINTS</span>
          </div>

          {/* Mobile Hamburg Trigger */}
          <div className="lg:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-expanded={isMobileMenuOpen}
              aria-label="Toggle Navigation Menu"
              className="p-2 text-emerald-900 hover:text-emerald-950 bg-white/40 backdrop-blur-xl rounded-xl border border-white/40"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Drop Drawer Nav */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden border-t border-white/30 bg-white/60 backdrop-blur-2xl rounded-b-3xl"
            >
              <div role="tablist" aria-label="Mobile Navigation" className="px-6 pt-2 pb-6 space-y-2">
                {menuOptions.map((opt) => (
                  <button
                    key={opt.id}
                    id={`mob-tab-${opt.id}`}
                    role="tab"
                    aria-selected={activeTab === opt.id}
                    aria-controls={`panel-${opt.id}`}
                    onClick={() => {
                      setActiveTab(opt.id as any);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold tracking-wide transition ${
                      activeTab === opt.id
                        ? 'text-emerald-950 bg-white/70 border border-white/50 shadow-2xs'
                        : 'text-emerald-800 hover:bg-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {opt.icon}
                      <span>{opt.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-emerald-800/40" aria-hidden="true" />
                  </button>
                ))}
                
                {/* Mobile points summary */}
                <div className="pt-3 border-t border-white/20">
                  <div className="flex items-center justify-between bg-emerald-800/10 p-4 rounded-2xl border border-emerald-500/10 text-xs font-bold text-emerald-900">
                    <span className="flex items-center gap-1.5">
                      <Award className="w-4 h-4" aria-hidden="true" />
                      Accumulated Score
                    </span>
                    <span className="font-mono font-bold">{totalPoints} PTS</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Primary Workspace Stage */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        
        {/* Dynamic Transition Wrapper */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="focus:outline-hidden"
          >
            {activeTab === 'overview' && (
              <OverviewTab
                footprint={computedFootprintBreakdown}
                streak={currentStreak}
                totalPoints={totalPoints}
                habitsCompletedToday={habitsCheckedCountToday}
                totalHabitsCount={ECO_HABITS.length}
                pledgedSavingKg={pledgedSavingsKgAnnual}
              />
            )}

            {activeTab === 'calculator' && (
              <CalculatorTab
                data={footprint}
                onChange={setFootprint}
                onReset={handleResetSimulator}
              />
            )}

            {activeTab === 'habits' && (
              <HabitsTab
                logs={logs}
                onToggleHabit={handleToggleHabit}
                streak={currentStreak}
              />
            )}

            {activeTab === 'pledges' && (
              <PledgesTab
                pledges={pledges}
                onTogglePledge={handleTogglePledge}
              />
            )}

            {activeTab === 'insights' && (
              <InsightsTab
                footprint={computedFootprintBreakdown}
                currentHabits={ECO_HABITS.filter((h) => todayLog?.completedHabitIds.includes(h.id)).map((h) => h.title)}
                pledgedIds={pledges.filter((p) => p.pledged).map((p) => p.title)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 mx-auto max-w-lg">
        <div className="bg-white/20 backdrop-blur-md px-6 py-2.5 rounded-full border border-white/20 text-center shadow-xs">
          <p className="text-[10px] text-emerald-950/60 font-bold tracking-wide uppercase flex items-center justify-center gap-1.5">
            <Leaf className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>EcoPrint Footprint Portal • Privacy-First Offline Ledger Storage</span>
            <span className="text-emerald-950/30 font-light">•</span>
            <span>Gemini AI 3.5</span>
          </p>
        </div>
      </footer>

    </div>
  );
}
