import React, { useState } from 'react';
import { CarbonFootprintData } from '../types';
import { Car, Flame, Apple, ShoppingBag, ArrowRight, Save, RotateCcw, HelpCircle, Check } from 'lucide-react';
import { calculateCarbonFootprint } from '../utils';

interface CalculatorTabProps {
  data: CarbonFootprintData;
  onChange: (newData: CarbonFootprintData) => void;
  onReset: () => void;
}

type SectionType = 'transport' | 'energy' | 'food' | 'consumption';

export default function CalculatorTab({ data, onChange, onReset }: CalculatorTabProps) {
  const [activeSection, setActiveSection] = useState<SectionType>('transport');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Update specific fields safely with complete TS checking
  const updateTransport = (field: keyof CarbonFootprintData['transport'], value: any) => {
    onChange({
      ...data,
      transport: {
        ...data.transport,
        [field]: value,
      },
    });
  };

  const updateEnergy = (field: keyof CarbonFootprintData['energy'], value: any) => {
    onChange({
      ...data,
      energy: {
        ...data.energy,
        [field]: value,
      },
    });
  };

  const updateFood = (field: keyof CarbonFootprintData['food'], value: any) => {
    onChange({
      ...data,
      food: {
        ...data.food,
        [field]: value,
      },
    });
  };

  const updateConsumption = (field: keyof CarbonFootprintData['consumption'], value: any) => {
    onChange({
      ...data,
      consumption: {
        ...data.consumption,
        [field]: value,
      },
    });
  };

  // Instant calculated carbon emissions
  const calculated = calculateCarbonFootprint(data);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Questionnaire Form (8 columns) */}
      <div className="glass-panel rounded-[32px] lg:col-span-8 overflow-hidden shadow-xs">
        {/* Navigation horizontal tabs for segments */}
        <div role="tablist" aria-label="Calculator Sections" className="flex border-b border-white/30 bg-white/20 p-2 gap-1 backdrop-blur-md">
          <button
            id="tab-calc-transport"
            role="tab"
            aria-selected={activeSection === 'transport'}
            aria-controls="transport-calculator"
            onClick={() => setActiveSection('transport')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-1 rounded-2xl text-xs font-bold tracking-wide transition ${
              activeSection === 'transport'
                ? 'bg-white/70 text-emerald-950 border border-white/40 shadow-2xs'
                : 'text-emerald-900 hover:bg-white/30 hover:text-emerald-950'
            }`}
          >
            <Car className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Transport</span>
          </button>
          <button
            id="tab-calc-energy"
            role="tab"
            aria-selected={activeSection === 'energy'}
            aria-controls="energy-calculator"
            onClick={() => setActiveSection('energy')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-1 rounded-2xl text-xs font-bold tracking-wide transition ${
              activeSection === 'energy'
                ? 'bg-white/70 text-emerald-950 border border-white/40 shadow-2xs'
                : 'text-emerald-900 hover:bg-white/30 hover:text-emerald-950'
            }`}
          >
            <Flame className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Home Energy</span>
          </button>
          <button
            id="tab-calc-food"
            role="tab"
            aria-selected={activeSection === 'food'}
            aria-controls="food-calculator"
            onClick={() => setActiveSection('food')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-1 rounded-2xl text-xs font-bold tracking-wide transition ${
              activeSection === 'food'
                ? 'bg-white/70 text-emerald-950 border border-white/40 shadow-2xs'
                : 'text-emerald-900 hover:bg-white/30 hover:text-emerald-950'
            }`}
          >
            <Apple className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Food & Diet</span>
          </button>
          <button
            id="tab-calc-consumption"
            role="tab"
            aria-selected={activeSection === 'consumption'}
            aria-controls="consumption-calculator"
            onClick={() => setActiveSection('consumption')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-1 rounded-2xl text-xs font-bold tracking-wide transition ${
              activeSection === 'consumption'
                ? 'bg-white/70 text-emerald-950 border border-white/40 shadow-2xs'
                : 'text-emerald-900 hover:bg-white/30 hover:text-emerald-950'
            }`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Consumption</span>
          </button>
        </div>

        {/* Wizard Panel Content */}
        <div className="p-6 sm:p-8 min-h-[350px]">
          {/* SECTION 1: TRANSPORT */}
          {activeSection === 'transport' && (
            <div id="transport-calculator" role="tabpanel" aria-labelledby="tab-calc-transport" className="space-y-6 animate-fade-in text-emerald-950">
              <div className="border-b border-white/30 pb-4">
                <h3 className="text-lg font-bold text-emerald-950 font-display flex items-center gap-2">
                  <Car className="text-emerald-700" />
                  Travel & Transportation
                </h3>
                <p className="text-xs text-emerald-800/70 mt-1 font-sans">
                  Private commutes and aviation are the leading contributors to individual carbon footprints.
                </p>
              </div>

              {/* Slider: Car Miles */}
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label htmlFor="slider-car-miles" className="text-sm font-bold text-emerald-900 font-sans flex items-center gap-1">
                    Car Travel
                  </label>
                  <span className="text-xs font-mono font-bold text-emerald-950 bg-white/50 px-2.5 py-1 rounded-lg border border-white/40 shadow-2xs">
                    {data.transport.carMilesPerWeek} miles / week
                  </span>
                </div>
                <input
                  id="slider-car-miles"
                  type="range"
                  min="0"
                  max="500"
                  step="10"
                  value={data.transport.carMilesPerWeek}
                  onChange={(e) => updateTransport('carMilesPerWeek', parseInt(e.target.value) || 0)}
                  className="w-full h-2 bg-emerald-900/10 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[11px] font-mono text-emerald-800">
                  <span>0 miles</span>
                  <span>Average: 120 mi</span>
                  <span>500+ miles</span>
                </div>
              </div>

              {/* Car Fuel Type Selection */}
              {data.transport.carMilesPerWeek > 0 && (
                <div className="space-y-2 pt-2">
                  <label id="label-engine-type" className="text-sm font-bold text-emerald-900 font-sans">Car Engine Type</label>
                  <div role="radiogroup" aria-labelledby="label-engine-type" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { id: 'gasoline', label: 'Gasoline', desc: 'Standard ICE' },
                      { id: 'diesel', label: 'Diesel', desc: 'Higher oxides' },
                      { id: 'hybrid', label: 'Hybrid', desc: 'Efficient' },
                      { id: 'electric', label: 'Electric', desc: 'Grid reliance' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={data.transport.carFuelType === item.id}
                        onClick={() => updateTransport('carFuelType', item.id)}
                        className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition ${
                          data.transport.carFuelType === item.id
                            ? 'border-emerald-600 bg-white/70 text-emerald-950 shadow-2xs'
                            : 'border-white/30 hover:border-white/50 text-emerald-900 bg-white/20'
                        }`}
                      >
                        <span className="text-xs font-bold leading-none">{item.label}</span>
                        <span className="text-[10px] text-emerald-850 mt-1 font-mono leading-none">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Public Transit Hours */}
              <div className="space-y-2 pt-4 border-t border-white/30">
                <div className="flex justify-between items-baseline">
                  <label htmlFor="slider-public-transit" className="text-sm font-bold text-emerald-900 font-sans">Public Transit usage</label>
                  <span className="text-xs font-mono font-bold text-emerald-950 bg-white/50 px-2.5 py-1 rounded-lg border border-white/40 shadow-2xs">
                    {data.transport.publicTransitHoursPerWeek} hours / week
                  </span>
                </div>
                <input
                  id="slider-public-transit"
                  type="range"
                  min="0"
                  max="40"
                  step="1"
                  value={data.transport.publicTransitHoursPerWeek}
                  onChange={(e) => updateTransport('publicTransitHoursPerWeek', parseInt(e.target.value) || 0)}
                  className="w-full h-2 bg-emerald-900/10 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[11px] font-mono text-emerald-800/50">
                  <span>0 hours (No transit)</span>
                  <span>Average: ~3 hrs</span>
                  <span>40 hours (Heavy commuter)</span>
                </div>
                <p className="text-[10px] text-emerald-800/60 leading-relaxed font-sans">
                  Saves up to 80% emissions compared to commuting in a single-occupancy vehicle.
                </p>
              </div>

              {/* Flights Counter */}
              <div className="space-y-3 pt-4 border-t border-white/30">
                <div>
                  <label className="text-sm font-bold text-emerald-900 font-sans block">Aviation & Flights</label>
                  <span className="text-xs text-emerald-800/50 font-sans">Round-trip flights taken annually.</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={data.transport.flightsPerYear <= 0}
                    onClick={() => updateTransport('flightsPerYear', Math.max(0, data.transport.flightsPerYear - 1))}
                    className="w-10 h-10 rounded-xl bg-white/30 hover:bg-white/50 disabled:opacity-40 text-emerald-950 font-bold flex items-center justify-center transition border border-white/30 font-mono shadow-2xs"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-lg font-black font-mono text-emerald-950">
                    {data.transport.flightsPerYear}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateTransport('flightsPerYear', data.transport.flightsPerYear + 1)}
                    className="w-10 h-10 rounded-xl bg-white/30 hover:bg-white/50 text-emerald-950 font-bold flex items-center justify-center transition border border-white/30 font-mono shadow-2xs"
                  >
                    +
                  </button>
                  <span className="text-[11px] text-emerald-800/60 font-mono font-bold pl-2">
                    (~{(data.transport.flightsPerYear * 0.38).toFixed(1)} tons CO₂e estimate)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: ENERGY */}
          {activeSection === 'energy' && (
            <div id="energy-calculator" role="tabpanel" aria-labelledby="tab-calc-energy" className="space-y-6 animate-fade-in text-emerald-950">
              <div className="border-b border-white/30 pb-4">
                <h3 className="text-lg font-bold text-emerald-950 font-display flex items-center gap-2">
                  <Flame className="text-emerald-700" />
                  Household Utilities & Power
                </h3>
                <p className="text-xs text-emerald-800 mt-1 font-sans">
                  Powering residential heating, appliances, and peak air conditioning takes heavy carbon footprint toll.
                </p>
              </div>

              {/* Electricity usage in Kwh */}
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label htmlFor="slider-electricity" className="text-sm font-bold text-emerald-900 font-sans">Monthly Electricity Usage</label>
                  <span className="text-xs font-mono font-bold text-emerald-950 bg-white/50 px-2.5 py-1 rounded-lg border border-white/40 shadow-2xs">
                    {data.energy.electricityKwhPerMonth} kWh / month
                  </span>
                </div>
                <input
                  id="slider-electricity"
                  type="range"
                  min="50"
                  max="1500"
                  step="25"
                  value={data.energy.electricityKwhPerMonth}
                  onChange={(e) => updateEnergy('electricityKwhPerMonth', parseInt(e.target.value) || 0)}
                  className="w-full h-2 bg-emerald-900/10 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[11px] font-mono text-emerald-800">
                  <span>50 kWh (Very low)</span>
                  <span>Average: ~350 kWh</span>
                  <span>1500 kWh (Heavy use)</span>
                </div>
              </div>

              {/* Has Solar Checkbox */}
              <div className="bg-white/40 rounded-2xl p-4 border border-white/40 flex items-center justify-between shadow-2xs">
                <div>
                  <span className="text-xs font-bold text-emerald-950 block font-display">Household Rooftop Solar Integration?</span>
                  <span className="text-[10px] text-emerald-800 font-sans">Reduces net grid power footprint draw by up to 85%.</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={data.energy.hasSolar}
                  aria-label="Household Rooftop Solar Integration"
                  onClick={() => updateEnergy('hasSolar', !data.energy.hasSolar)}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 outline-hidden ${
                    data.energy.hasSolar ? 'bg-emerald-600' : 'bg-white/30'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 bg-white w-5 h-5 rounded-full transition-transform duration-200 ${
                      data.energy.hasSolar ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>

              {/* Heating Fuel Type */}
              <div className="space-y-2 pt-4 border-t border-white/30">
                <label id="label-heating-fuel" className="text-sm font-bold text-emerald-900 font-sans">Main Home Heating Fuel</label>
                <div role="radiogroup" aria-labelledby="label-heating-fuel" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: 'naturalGas', label: 'Natural Gas', desc: 'Fossil gas burner' },
                    { id: 'heatingOil', label: 'Heating Oil', desc: 'High carbons' },
                    { id: 'electricity', label: 'Heat Pump', desc: 'Grid efficient' },
                    { id: 'none', label: 'No Fuel/Wood', desc: 'Minimal/Passive' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={data.energy.heatingFuel === item.id}
                      onClick={() => updateEnergy('heatingFuel', item.id)}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition ${
                        data.energy.heatingFuel === item.id
                          ? 'border-emerald-600 bg-white/70 text-emerald-950 shadow-2xs'
                          : 'border-white/30 hover:border-white/50 text-emerald-900 bg-white/20'
                      }`}
                    >
                      <span className="text-xs font-bold leading-none">{item.label}</span>
                      <span className="text-[10px] text-emerald-850 mt-1 font-mono leading-none">{item.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Heating fuel cost if not none */}
              {data.energy.heatingFuel !== 'none' && (
                <div className="space-y-2 pt-2 animate-fade-in">
                  <div className="flex justify-between items-baseline">
                    <label htmlFor="slider-heating-cost" className="text-sm font-bold text-emerald-900 font-sans">Heating Fuel Cost / Month</label>
                    <span className="text-xs font-mono font-bold text-emerald-950 bg-white/50 px-2 py-0.5 rounded-lg border border-white/20">
                      ${data.energy.heatingFuelCostPerMonth} USD
                    </span>
                  </div>
                  <input
                    id="slider-heating-cost"
                    type="range"
                    min="0"
                    max="300"
                    step="10"
                    value={data.energy.heatingFuelCostPerMonth}
                    onChange={(e) => updateEnergy('heatingFuelCostPerMonth', parseInt(e.target.value) || 0)}
                    className="w-full h-2 bg-emerald-900/10 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-emerald-800/50">
                    <span>$0</span>
                    <span>Average: $80</span>
                    <span>$300+</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SECTION 3: FOOD */}
          {activeSection === 'food' && (
            <div id="food-calculator" role="tabpanel" aria-labelledby="tab-calc-food" className="space-y-6 animate-fade-in text-emerald-950">
              <div className="border-b border-white/30 pb-4">
                <h3 className="text-lg font-bold text-emerald-950 font-display flex items-center gap-2">
                  <Apple className="text-emerald-700" />
                  Dietary Patterns & Agriculture
                </h3>
                <p className="text-xs text-emerald-800 mt-1 font-sans">
                  Livestock, land expansion, compost-free food rotting, and global distributions are heavy carbon elements.
                </p>
              </div>

              {/* Diet Type Segments */}
              <div className="space-y-2">
                <label id="label-diet-type" className="text-sm font-bold text-emerald-900 font-sans">Primary Eating Habits</label>
                <div role="radiogroup" aria-labelledby="label-diet-type" className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  {[
                    { id: 'heavyMeat', label: 'Heavy Meat', desc: 'Meat with most meals' },
                    { id: 'balanced', label: 'Omnivore', desc: 'Typical meat/poultry diet' },
                    { id: 'vegetarian', label: 'Vegetarian', desc: 'No meat, dairy ok' },
                    { id: 'vegan', label: 'Plant-Based', desc: 'Zero bovine & dairy stress' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={data.food.dietType === item.id}
                      onClick={() => updateFood('dietType', item.id)}
                      className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition ${
                        data.food.dietType === item.id
                          ? 'border-emerald-600 bg-white/70 text-emerald-950 shadow-2xs'
                          : 'border-white/30 hover:border-white/50 text-emerald-900 bg-white/20'
                      }`}
                    >
                      <span className="text-xs font-bold leading-none">{item.label}</span>
                      <span className="text-[10px] text-emerald-850 mt-1.5 font-mono leading-relaxed">{item.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Food Waste Rate */}
              <div className="space-y-2 pt-4 border-t border-white/30">
                <label id="label-food-waste" className="text-sm font-bold text-emerald-900 font-sans">Estimated Kitchen Food Waste</label>
                <div role="radiogroup" aria-labelledby="label-food-waste" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: 'none', label: 'Zero Waste', desc: 'Eat leftover meals' },
                    { id: 'low', label: 'Low Waste', desc: 'Very minimal spoils' },
                    { id: 'medium', label: 'Medium Waste', desc: 'Occasional expired items' },
                    { id: 'high', label: 'High Waste', desc: 'Throw away frequent items' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={data.food.foodWastePct === item.id}
                      onClick={() => updateFood('foodWastePct', item.id)}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition ${
                        data.food.foodWastePct === item.id
                          ? 'border-emerald-600 bg-white/70 text-emerald-950 shadow-2xs'
                          : 'border-white/30 hover:border-white/50 text-emerald-900 bg-white/20'
                      }`}
                    >
                      <span className="text-xs font-bold leading-none">{item.label}</span>
                      <span className="text-[10px] text-emerald-850 mt-1 font-mono leading-none">{item.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Local Food slider */}
              <div className="space-y-2 pt-4 border-t border-white/30">
                <div className="flex justify-between items-baseline">
                  <label htmlFor="slider-local-food" className="text-sm font-bold text-emerald-900 font-sans">Regional / Locally Sourced Food</label>
                  <span className="text-xs font-mono font-bold text-emerald-950 bg-white/50 px-2.5 py-1 rounded-lg border border-white/40 shadow-2xs">
                    {data.food.localFoodPct}% of grocery cart
                  </span>
                </div>
                <input
                  id="slider-local-food"
                  type="range"
                  min="0"
                  max="100"
                  step="25"
                  value={data.food.localFoodPct}
                  onChange={(e) => updateFood('localFoodPct', parseInt(e.target.value) || 0)}
                  className="w-full h-2 bg-emerald-900/10 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[11px] font-mono text-emerald-800">
                  <span>0% (All global imports)</span>
                  <span>50% (Standard focus)</span>
                  <span>100% (Strictly regional)</span>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 4: CONSUMPTION */}
          {activeSection === 'consumption' && (
            <div id="consumption-calculator" role="tabpanel" aria-labelledby="tab-calc-consumption" className="space-y-6 animate-fade-in text-emerald-950">
              <div className="border-b border-white/30 pb-4">
                <h3 className="text-lg font-bold text-emerald-950 font-display flex items-center gap-2">
                  <ShoppingBag className="text-emerald-700" />
                  Commercial Shopping & Consumption
                </h3>
                <p className="text-xs text-emerald-800 mt-1 font-sans">
                  The manufacturing of fast-apparel textiles and multi-device electronic assembly yields substantial global emissions footprints.
                </p>
              </div>

              {/* Clothing Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label htmlFor="slider-clothing" className="text-sm font-bold text-emerald-900 font-sans">New Clothing Items Purchased</label>
                  <span className="text-xs font-mono font-bold text-emerald-950 bg-white/50 px-2.5 py-1 rounded-lg border border-white/40 shadow-2xs">
                    {data.consumption.clothingPurchasedPerMonth} per month
                  </span>
                </div>
                <input
                  id="slider-clothing"
                  type="range"
                  min="0"
                  max="15"
                  step="1"
                  value={data.consumption.clothingPurchasedPerMonth}
                  onChange={(e) => updateConsumption('clothingPurchasedPerMonth', parseInt(e.target.value) || 0)}
                  className="w-full h-2 bg-emerald-900/10 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[11px] font-mono text-emerald-800">
                  <span>0 items (Circular/Zero buy)</span>
                  <span>Average: 2 items</span>
                  <span>15+ items (Fast fashion)</span>
                </div>
              </div>

              {/* Electronics Slider */}
              <div className="space-y-2 pt-4 border-t border-white/30">
                <div className="flex justify-between items-baseline">
                  <label htmlFor="slider-electronics" className="text-sm font-bold text-emerald-900 font-sans">New Electronic Devices / Gadgets</label>
                  <span className="text-xs font-mono font-bold text-emerald-950 bg-white/50 px-2.5 py-1 rounded-lg border border-white/40 shadow-2xs">
                    {data.consumption.electronicsPurchasedPerYear} per year
                  </span>
                </div>
                <input
                  id="slider-electronics"
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={data.consumption.electronicsPurchasedPerYear}
                  onChange={(e) => updateConsumption('electronicsPurchasedPerYear', parseInt(e.target.value) || 0)}
                  className="w-full h-2 bg-emerald-900/10 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[11px] font-mono text-emerald-800">
                  <span>0 (Repair-first focus)</span>
                  <span>Average: 1 device</span>
                  <span>10+ devices</span>
                </div>
              </div>

              {/* Recycling Habits */}
              <div className="space-y-2 pt-4 border-t border-white/30">
                <label id="label-recycling-routine" className="text-sm font-bold text-emerald-900 font-sans">Weekly Recycling Routine</label>
                <div role="radiogroup" aria-labelledby="label-recycling-routine" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'everything', label: 'Obsessive Recycler', desc: 'Sort papers, tins, and organic matter' },
                    { id: 'some', label: 'Average Sorter', desc: 'Recycle easy materials occasionally' },
                    { id: 'nothing', label: 'Landfill Focus', desc: 'All materials throw together in single bin' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={data.consumption.recyclingHabit === item.id}
                      onClick={() => updateConsumption('recyclingHabit', item.id)}
                      className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition ${
                        data.consumption.recyclingHabit === item.id
                          ? 'border-emerald-600 bg-white/70 text-emerald-950 shadow-2xs'
                          : 'border-white/30 hover:border-white/50 text-emerald-900 bg-white/20'
                      }`}
                    >
                      <span className="text-xs font-bold leading-none">{item.label}</span>
                      <span className="text-[10px] text-emerald-850 mt-1.5 font-mono leading-relaxed">{item.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Controls */}
        <div className="bg-white/40 px-6 py-4 flex items-center justify-between border-t border-white/30">
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-emerald-900/60 hover:text-emerald-950 transition font-mono uppercase"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Inputs
          </button>

          <div className="flex items-center gap-2">
            {activeSection !== 'consumption' ? (
              <button
                type="button"
                onClick={() => {
                  const sequence: SectionType[] = ['transport', 'energy', 'food', 'consumption'];
                  const curIdx = sequence.indexOf(activeSection);
                  setActiveSection(sequence[curIdx + 1]);
                }}
                className="flex items-center gap-1.5 bg-emerald-800 text-white rounded-xl px-4 py-2 text-xs font-bold hover:bg-emerald-900 transition border border-emerald-700/20 shadow-xs"
              >
                Next Section
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSavedSuccess(true);
                  setTimeout(() => setSavedSuccess(false), 2500);
                }}
                className="flex items-center gap-1.5 bg-emerald-600 text-white rounded-xl px-4 py-2 text-xs font-bold hover:bg-emerald-700 transition shadow-xs"
              >
                {savedSuccess ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                {savedSuccess ? 'Settings Synced!' : 'Lock in Calculations'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Instant Stat Breakdown Panel (4 columns) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="glass-card-dark text-white rounded-[32px] p-6 shadow-md">
          <h4 className="text-[10px] font-mono tracking-widest text-[#10b981] uppercase font-bold">Real-time simulator</h4>
          <span className="text-base font-bold font-display mt-1 block">Annual Impact Breakdown</span>
          
          <div className="mt-6 space-y-4">
            {/* Instant Total */}
            <div className="pb-4 border-b border-white/10 flex items-baseline justify-between">
              <span className="text-sm text-emerald-200/75">Total Estimate :</span>
              <div className="text-right">
                <span className="text-3xl font-black text-white font-display">{calculated.total}</span>
                <span className="text-[10px] text-emerald-300 block font-mono">Tons CO₂e / Year</span>
              </div>
            </div>

            {/* Category Bars */}
            <div className="space-y-3 pt-2">
              {[
                { label: 'Transport', value: calculated.transport, max: 10, color: 'bg-blue-400' },
                { label: 'Utilities', value: calculated.energy, max: 8, color: 'bg-amber-400' },
                { label: 'Diet & Food', value: calculated.food, max: 4, color: 'bg-emerald-400' },
                { label: 'Consumption', value: calculated.consumption, max: 4, color: 'bg-pink-400' },
              ].map((bar, index) => {
                const pct = Math.min(100, (bar.value / bar.max) * 100);
                return (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between text-xs text-emerald-100">
                      <span>{bar.label}</span>
                      <span className="font-bold text-white font-mono">{bar.value} tons</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
                      <div className={`h-full ${bar.color} rounded-full transition-all duration-300`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="bg-white/10 rounded-2xl p-4 mt-6 border border-white/10 text-[11px] text-emerald-100 leading-relaxed font-sans">
            <span className="font-bold text-[#eab308] block mb-0.5">💡 Slider Experiment Note</span>
            Adjust values like switching from diesel to electric car engine or shaving utility kWh to immediately see the carbon bar shrinkage.
          </div>
        </div>

        {/* Informative Help Tips */}
        <div className="glass-panel rounded-[32px] p-6 shadow-xs space-y-4">
          <h4 className="text-xs font-bold font-display text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-emerald-700" />
            Did you know?
          </h4>
          <div className="space-y-3 text-xs text-emerald-900/85 leading-relaxed font-sans">
            <p>
              • Bovine agricultural stress (cow livestock) produces massive methane emissions. Shifting from meat towards vegetarian foods shaves over <span className="font-bold text-emerald-800">1.2 metric tons</span> off your yearly profile instantly.
            </p>
            <p>
              • Phantom power draw (gadgets plugged into standby) represents approx <span className="font-bold text-emerald-800">10%</span> of typical utility costs, representing nearly 200kg of avoidable coal combustion emissions per home.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
