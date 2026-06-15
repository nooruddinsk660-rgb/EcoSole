// Emission factors (kg CO2e per unit), sourced/approximated from
// DEFRA 2024 Conversion Factors and IPCC AR6-aligned averages.
// These are illustrative averages for India-context personal tracking.

export const CATEGORIES = {
  transport: {
    id: 'transport',
    label: 'Transport',
    unit: 'km',
    icon: 'car',
    color: '#0F3D2E',
    options: [
      { id: 'car_petrol', label: 'Petrol car', factor: 0.192 },
      { id: 'car_diesel', label: 'Diesel car', factor: 0.171 },
      { id: 'car_ev', label: 'Electric car', factor: 0.053 },
      { id: 'bike', label: 'Two-wheeler', factor: 0.083 },
      { id: 'bus', label: 'Bus', factor: 0.105 },
      { id: 'train', label: 'Train / Metro', factor: 0.041 },
      { id: 'flight_domestic', label: 'Flight (domestic)', factor: 0.255 },
      { id: 'walk_cycle', label: 'Walk / Cycle', factor: 0 },
    ],
  },
  energy: {
    id: 'energy',
    label: 'Energy',
    unit: 'kWh',
    icon: 'zap',
    color: '#5B8C6E',
    options: [
      { id: 'grid_electricity', label: 'Grid electricity', factor: 0.708 },
      { id: 'lpg', label: 'LPG cooking gas (kg)', factor: 2.983 },
      { id: 'solar', label: 'Solar (self-generated)', factor: 0.041 },
    ],
  },
  food: {
    id: 'food',
    label: 'Food',
    unit: 'serving',
    icon: 'utensils',
    color: '#E8D34A',
    options: [
      { id: 'beef', label: 'Red meat meal', factor: 6.61 },
      { id: 'chicken', label: 'Chicken / poultry meal', factor: 1.57 },
      { id: 'fish', label: 'Fish / seafood meal', factor: 1.34 },
      { id: 'dairy', label: 'Dairy-heavy meal', factor: 1.1 },
      { id: 'vegetarian', label: 'Vegetarian meal', factor: 0.59 },
      { id: 'vegan', label: 'Vegan meal', factor: 0.39 },
    ],
  },
  waste: {
    id: 'waste',
    label: 'Waste',
    unit: 'kg',
    icon: 'trash-2',
    color: '#0A2B20',
    options: [
      { id: 'landfill', label: 'Mixed waste (landfill)', factor: 0.58 },
      { id: 'recycled', label: 'Recycled waste', factor: 0.021 },
      { id: 'composted', label: 'Composted organic waste', factor: 0.01 },
    ],
  },
};

// National average for context comparison (kg CO2e / day), India ~ 1.9 t/year
export const NATIONAL_AVG_DAILY = 5.2;
export const GLOBAL_AVG_DAILY = 12.0;
export const PARIS_TARGET_DAILY = 5.5; // ~2 tonnes/year by 2050 target

export const SECTION_TIPS = {
  transport: [
    'Combine errands into a single trip to cut cold-start emissions.',
    'Swap one short car trip a week for walking or cycling.',
    'Carpooling for a regular commute can roughly halve its footprint.',
  ],
  energy: [
    'Switch to LED bulbs — they use about 75% less energy than incandescent.',
    'Unplug chargers and appliances on standby; phantom load adds up.',
    'Set water heaters to 50°C instead of max to save energy.',
  ],
  food: [
    'One plant-based meal a day can cut your food footprint significantly.',
    'Local, seasonal produce travels less and stores better.',
    'Plan meals to reduce food waste — wasted food wastes its full footprint.',
  ],
  waste: [
    'Separate recyclables — recycling cuts waste emissions by ~95%.',
    'Compost organic scraps to avoid methane-heavy landfill decay.',
    'Choose products with minimal or reusable packaging.',
  ],
};
