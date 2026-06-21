import { describe, it, expect } from 'vitest';
import { calculateCarbonFootprint, DEFAULT_FOOTPRINT_DATA } from './utils';

describe('calculateCarbonFootprint', () => {
  it('calculates baseline emissions correctly', () => {
    const results = calculateCarbonFootprint(DEFAULT_FOOTPRINT_DATA);
    expect(results).toBeDefined();
    expect(results.total).toBeGreaterThan(0);
    expect(results.transport).toBe(3.48); 
    expect(results.energy).toBe(3.09); 
    expect(results.food).toBe(1.73); 
    expect(results.consumption).toBe(0.26); 
    expect(results.total).toBe(8.57); 
  });

  it('reduces transport emissions when using hybrid or electric engine types', () => {
    const electricData = {
      ...DEFAULT_FOOTPRINT_DATA,
      transport: {
        ...DEFAULT_FOOTPRINT_DATA.transport,
        carFuelType: 'electric' as const,
      },
    };
    const baseline = calculateCarbonFootprint(DEFAULT_FOOTPRINT_DATA);
    const electric = calculateCarbonFootprint(electricData);
    expect(electric.transport).toBeLessThan(baseline.transport);
  });

  it('reduces food emissions significantly when on vegan diet', () => {
    const veganData = {
      ...DEFAULT_FOOTPRINT_DATA,
      food: {
        ...DEFAULT_FOOTPRINT_DATA.food,
        dietType: 'vegan' as const,
      },
    };
    const baseline = calculateCarbonFootprint(DEFAULT_FOOTPRINT_DATA);
    const vegan = calculateCarbonFootprint(veganData);
    expect(vegan.food).toBeLessThan(baseline.food);
  });

  it('offsets energy emissions when rooftop solar is active', () => {
    const solarData = {
      ...DEFAULT_FOOTPRINT_DATA,
      energy: {
        ...DEFAULT_FOOTPRINT_DATA.energy,
        hasSolar: true,
      },
    };
    const baseline = calculateCarbonFootprint(DEFAULT_FOOTPRINT_DATA);
    const solar = calculateCarbonFootprint(solarData);
    expect(solar.energy).toBeLessThan(baseline.energy);
  });
});
