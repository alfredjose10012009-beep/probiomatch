import type { FoodMatrix } from '../types/bioinformatics';

export const FOOD_MATRICES: FoodMatrix[] = [
  {
    id: 'dairy',
    name: 'Fermented Dairy Yogurt',
    defaultPh: 4.3,
    defaultTempC: 4,
    defaultShelfDays: 28,
    waterActivity: 0.96,
    bufferingCapacity: 0.85,
    description:
      'Casein-rich fermented milk matrix with high protein buffering capacity protecting cells during chilled storage.',
  },
  {
    id: 'juice',
    name: 'Citrus / Berry Juice',
    defaultPh: 3.4,
    defaultTempC: 6,
    defaultShelfDays: 21,
    waterActivity: 0.98,
    bufferingCapacity: 0.28,
    description:
      'Low-pH organic acid beverage imposing severe proton stress and minimal buffering capacity during refrigerated distribution.',
  },
  {
    id: 'cereal',
    name: 'Fermented Oat / Cereal',
    defaultPh: 4.8,
    defaultTempC: 10,
    defaultShelfDays: 35,
    waterActivity: 0.88,
    bufferingCapacity: 0.62,
    description:
      'Beta-glucan and prebiotic fiber suspension supporting moderate buffering and extended shelf stability.',
  },
  {
    id: 'kefir',
    name: 'Plant-Based Kefir',
    defaultPh: 4.1,
    defaultTempC: 5,
    defaultShelfDays: 24,
    waterActivity: 0.95,
    bufferingCapacity: 0.56,
    description:
      'Coconut and oat symbiotic culture beverage balancing mild acidity with plant-lipid emulsion protection.',
  },
];

export function getFoodMatrixById(id: FoodMatrix['id']): FoodMatrix {
  return FOOD_MATRICES.find((matrix) => matrix.id === id) ?? FOOD_MATRICES[0];
}
