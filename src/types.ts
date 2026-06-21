export interface CarbonFootprintData {
  transport: {
    carMilesPerWeek: number;
    carFuelType: 'gasoline' | 'diesel' | 'hybrid' | 'electric';
    publicTransitHoursPerWeek: number;
    flightsPerYear: number;
  };
  energy: {
    electricityKwhPerMonth: number;
    heatingFuel: 'naturalGas' | 'heatingOil' | 'electricity' | 'none';
    heatingFuelCostPerMonth: number; // in local currencies / approximate units
    hasSolar: boolean;
  };
  food: {
    dietType: 'heavyMeat' | 'balanced' | 'vegetarian' | 'vegan';
    foodWastePct: 'none' | 'low' | 'medium' | 'high';
    localFoodPct: number; // 0 to 100
  };
  consumption: {
    clothingPurchasedPerMonth: number;
    electronicsPurchasedPerYear: number;
    recyclingHabit: 'everything' | 'some' | 'nothing';
  };
}

export interface EcoHabit {
  id: string;
  title: string;
  description: string;
  category: 'transport' | 'energy' | 'food' | 'consumption';
  co2SavingGrams: number; // estimated grams of CO2 saved per completion
  points: number; // gamification points
}

export interface DailyHabitLog {
  date: string; // YYYY-MM-DD
  completedHabitIds: string[];
}

export interface CompactPledge {
  id: string;
  title: string;
  description: string;
  category: 'transport' | 'energy' | 'food' | 'consumption';
  co2SavingKgPerYear: number;
  difficulty: 'easy' | 'medium' | 'hard';
  pledged: boolean;
}

export interface PersonalizedEcoInsights {
  co2ScoreAnalysis: string;
  transportAdvice: string;
  energyAdvice: string;
  foodAdvice: string;
  consumptionAdvice: string;
  tailoredActions: Array<{
    title: string;
    description: string;
    category: 'transport' | 'energy' | 'food' | 'consumption';
    estimatedSavingsKgYear: number;
    priority: 'high' | 'medium' | 'low';
  }>;
  motivationalEcoMantra: string;
}
