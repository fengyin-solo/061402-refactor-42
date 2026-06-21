export const RESOURCE_TYPES = {
  FOOD: 'food',
  WATER: 'water',
  WOOD: 'wood',
  STONE: 'stone'
};

export const resourcesConfig = {
  [RESOURCE_TYPES.FOOD]: {
    name: '食物',
    icon: '🍖',
    initial: 100,
    max: null,
    decayRate: 5,
    decayInterval: 60000,
    description: '维持生存的必需品'
  },
  [RESOURCE_TYPES.WATER]: {
    name: '淡水',
    icon: '💧',
    initial: 100,
    max: null,
    decayRate: 5,
    decayInterval: 60000,
    description: '维持生存的必需品'
  },
  [RESOURCE_TYPES.WOOD]: {
    name: '木材',
    icon: '🪵',
    initial: 100,
    max: null,
    decayRate: 0,
    decayInterval: 0,
    description: '建造和制作的基础材料'
  },
  [RESOURCE_TYPES.STONE]: {
    name: '石头',
    icon: '⛏️',
    initial: 100,
    max: null,
    decayRate: 0,
    decayInterval: 0,
    description: '建造和制作的基础材料'
  }
};

export const getResourceConfig = (type) => resourcesConfig[type] || null;

export const getAllResourceTypes = () => Object.keys(resourcesConfig);

export const getInitialResources = () => {
  const resources = {};
  for (const [type, config] of Object.entries(resourcesConfig)) {
    resources[type] = config.initial;
  }
  return resources;
};
