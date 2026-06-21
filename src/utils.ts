import { CarbonFootprintData, EcoHabit, CompactPledge } from './types';

export const DEFAULT_FOOTPRINT_DATA: CarbonFootprintData = {
  transport: {
    carMilesPerWeek: 120,
    carFuelType: 'gasoline',
    publicTransitHoursPerWeek: 3,
    flightsPerYear: 2,
  },
  energy: {
    electricityKwhPerMonth: 350,
    heatingFuel: 'naturalGas',
    heatingFuelCostPerMonth: 80,
    hasSolar: false,
  },
  food: {
    dietType: 'balanced',
    foodWastePct: 'low',
    localFoodPct: 25,
  },
  consumption: {
    clothingPurchasedPerMonth: 2,
    electronicsPurchasedPerYear: 1,
    recyclingHabit: 'some',
  },
};

export const ECO_HABITS: EcoHabit[] = [
  {
    id: 'habit_commute',
    title: 'Active / Eco Commuting',
    description: 'Walked, cycled, or took public transit instead of riding alone in an ICE car.',
    category: 'transport',
    co2SavingGrams: 1800,
    points: 25,
  },
  {
    id: 'habit_plant_based',
    title: 'Plant-Based Day',
    description: 'Ate entirely meat-free, vegan or vegetarian meals today to cut livestock strain.',
    category: 'food',
    co2SavingGrams: 1400,
    points: 20,
  },
  {
    id: 'habit_appliances',
    title: 'Standby Savior',
    description: 'Turned off standby appliances, chargers, and idle lights to remove phantom energy load.',
    category: 'energy',
    co2SavingGrams: 350,
    points: 10,
  },
  {
    id: 'habit_cold_dry',
    title: 'Cold Wash & Line Dry',
    description: 'Washed a load of laundry on cold temperature setting and skipped the heated dryer.',
    category: 'energy',
    co2SavingGrams: 500,
    points: 15,
  },
  {
    id: 'habit_zero_waste',
    title: 'Zero-Waste Packing',
    description: 'Used reusable containers, coffee cups, or bags; rejected single-use plastics.',
    category: 'consumption',
    co2SavingGrams: 200,
    points: 10,
  },
  {
    id: 'habit_food_scraps',
    title: 'Plate Polisher & Composter',
    description: 'Ate all prepared food to minimize waste, and composted remaining organic peels/seeds.',
    category: 'food',
    co2SavingGrams: 450,
    points: 15,
  },
  {
    id: 'habit_thrift',
    title: 'Buy Nothing / Thrift',
    description: 'Skipped buying new commercial products; chose second-hand or postponed purchase.',
    category: 'consumption',
    co2SavingGrams: 1200,
    points: 25,
  }
];

export const PRESEEDED_PLEDGES: CompactPledge[] = [
  {
    id: 'pledge_led_bulb',
    title: 'Switch to 100% LED bulbs',
    description: 'Replace standard incandescent bulbs with high-efficiency LEDs across your household.',
    category: 'energy',
    co2SavingKgPerYear: 120,
    difficulty: 'easy',
    pledged: false,
  },
  {
    id: 'pledge_low_flow_shower',
    title: 'Aerated Low-Flow Showerheads',
    description: 'Install simple modern aerators to reduce water usage and associated water-heating fuel by 30%.',
    category: 'energy',
    co2SavingKgPerYear: 90,
    difficulty: 'easy',
    pledged: false,
  },
  {
    id: 'pledge_meatfree_day',
    title: 'Meat-Free Monday',
    description: 'Commit to fully plant-based food at least one full day every single week.',
    category: 'food',
    co2SavingKgPerYear: 320,
    difficulty: 'medium',
    pledged: false,
  },
  {
    id: 'pledge_temp_adjust',
    title: 'Thermostat Eco-Offset',
    description: 'Adjust thermostat by 2°F (cooler in winter, warmer in summer) to shave off peak heating/cooling loads.',
    category: 'energy',
    co2SavingKgPerYear: 280,
    difficulty: 'medium',
    pledged: false,
  },
  {
    id: 'pledge_car_switch',
    title: 'One Car-Free Day Weekly',
    description: 'Park your private vehicle and substitute it with public rail, cycling, or working from home.',
    category: 'transport',
    co2SavingKgPerYear: 450,
    difficulty: 'hard',
    pledged: false,
  },
  {
    id: 'pledge_green_utility',
    title: '100% Green Power Plan',
    description: 'Contact your utility provider or switch to a certified renewable electricity supplier to zero grid-power emissions.',
    category: 'energy',
    co2SavingKgPerYear: 1500,
    difficulty: 'hard',
    pledged: false,
  },
];

export function calculateCarbonFootprint(data: CarbonFootprintData) {
  // 1. TRANSPORT CALCULATIONS
  // Car Fuel Emission Factors (kg CO2e per mile)
  let carFactor = 0.404; // Gasoline default
  if (data.transport.carFuelType === 'diesel') carFactor = 0.430;
  if (data.transport.carFuelType === 'hybrid') carFactor = 0.200;
  if (data.transport.carFuelType === 'electric') carFactor = 0.050; // offset account for grid charging

  const carTons = (data.transport.carMilesPerWeek * 52 * carFactor) / 1000;
  
  // Transit Hours
  // Assume average speed of 22mph, transit emissions ~ 0.06 kg per mile -> ~ 1.3 kg CO2e per transit hour
  const transitTons = (data.transport.publicTransitHoursPerWeek * 52 * 1.3) / 1000;
  
  // Flights (CO2 per flight: average domestic + medium haul average of ~380 kg)
  const flightTons = (data.transport.flightsPerYear * 380) / 1000;
  
  const transportTons = carTons + transitTons + flightTons;

  // 2. ENERGY CALCULATIONS
  // Grid electricity emissions coefficient: US Average ~ 0.37 kg CO2e per kWh
  const solarMultiplier = data.energy.hasSolar ? 0.15 : 1.0;
  const electricityTons = (data.energy.electricityKwhPerMonth * 12 * 0.37 * solarMultiplier) / 1000;

  // Heating fuels emission factors (estimated kg CO2 offset per unit spending in dollars)
  let heatingFactor = 0;
  if (data.energy.heatingFuel === 'naturalGas') heatingFactor = 1.6;
  if (data.energy.heatingFuel === 'heatingOil') heatingFactor = 2.6;
  if (data.energy.heatingFuel === 'electricity') heatingFactor = 1.0; // split grid heating
  const heatingTons = (data.energy.heatingFuelCostPerMonth * 12 * heatingFactor) / 1000;

  const energyTons = electricityTons + heatingTons;

  // 3. FOOD CALCULATIONS
  // Diet type baseline annual footprint in tons CO2e
  let dietBase = 1.8; // balanced default
  if (data.food.dietType === 'heavyMeat') dietBase = 2.6;
  if (data.food.dietType === 'vegetarian') dietBase = 1.1;
  if (data.food.dietType === 'vegan') dietBase = 0.7;

  // Waste percentage modifier
  let wasteModifier = 1.0;
  if (data.food.foodWastePct === 'none') wasteModifier = 0.85;
  if (data.food.foodWastePct === 'medium') wasteModifier = 1.15;
  if (data.food.foodWastePct === 'high') wasteModifier = 1.35;

  // Local Food offset (reduces foods distribution cost by up to 15%)
  const localOffsetPct = (data.food.localFoodPct / 100) * 0.15;
  const foodTons = dietBase * wasteModifier * (1 - localOffsetPct);

  // 4. CONSUMPTION CALCULATIONS
  // Clothing manufacturing: average new apparel item has ~14kg CO2 footprint
  const clothingTons = (data.consumption.clothingPurchasedPerMonth * 12 * 14) / 1000;
  
  // Electronics manufacturing: average device (phone, screen, laptop) is around ~75kg CO2 lifecycle impact
  const electronicsTons = (data.consumption.electronicsPurchasedPerYear * 75) / 1000;

  // Recycle credit offset (kg CO2)
  let recycleOffset = 0;
  if (data.consumption.recyclingHabit === 'everything') recycleOffset = -0.35;
  if (data.consumption.recyclingHabit === 'some') recycleOffset = -0.15;
  if (data.consumption.recyclingHabit === 'nothing') recycleOffset = 0.10;

  const consumptionTons = Math.max(0.1, clothingTons + electronicsTons + recycleOffset);

  // RETURN DETAILED AND TOTAL SCORES
  return {
    transport: Number(transportTons.toFixed(2)),
    energy: Number(energyTons.toFixed(2)),
    food: Number(foodTons.toFixed(2)),
    consumption: Number(consumptionTons.toFixed(2)),
    total: Number((transportTons + energyTons + foodTons + consumptionTons).toFixed(2)),
  };
}

// Simple country / average comparisons
export const REGIONAL_AVERAGES = {
  global: 4.8,
  us: 15.5,
  europe: 6.8,
  india: 1.9,
};
