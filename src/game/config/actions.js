import { RESOURCE_TYPES } from './resources';

export const ACTION_TYPES = {
  GATHER_FOOD: 'gatherFood',
  COLLECT_WATER: 'collectWater',
  CHOP_WOOD: 'chopWood',
  MINE_STONE: 'mineStone',
  BUILD_SHELTER: 'buildShelter',
  CRAFT_TOOLS: 'craftTools'
};

export const ACTION_CATEGORIES = {
  GATHERING: 'gathering',
  CRAFTING: 'crafting',
  BUILDING: 'building'
};

export const actionsConfig = {
  [ACTION_TYPES.GATHER_FOOD]: {
    id: ACTION_TYPES.GATHER_FOOD,
    name: '采集食物',
    icon: '🍓',
    description: '在岛上寻找可食用的果实和动物',
    category: ACTION_CATEGORIES.GATHERING,
    duration: 30000,
    cost: {},
    gain: {
      [RESOURCE_TYPES.FOOD]: 20
    },
    unlocked: true,
    successMessage: '采集完成！获得了{amount}食物',
    startMessage: '开始采集食物...'
  },
  [ACTION_TYPES.COLLECT_WATER]: {
    id: ACTION_TYPES.COLLECT_WATER,
    name: '收集淡水',
    icon: '💧',
    description: '收集雨水或净化海水',
    category: ACTION_CATEGORIES.GATHERING,
    duration: 60000,
    cost: {},
    gain: {
      [RESOURCE_TYPES.WATER]: 30
    },
    unlocked: true,
    successMessage: '收集完成！获得了{amount}淡水',
    startMessage: '开始收集淡水...'
  },
  [ACTION_TYPES.CHOP_WOOD]: {
    id: ACTION_TYPES.CHOP_WOOD,
    name: '砍伐木材',
    icon: '🪓',
    description: '砍伐树木获取木材资源',
    category: ACTION_CATEGORIES.GATHERING,
    duration: 120000,
    cost: {},
    gain: {
      [RESOURCE_TYPES.WOOD]: 15
    },
    unlocked: true,
    successMessage: '砍伐完成！获得了{amount}木材',
    startMessage: '开始砍伐木材...'
  },
  [ACTION_TYPES.MINE_STONE]: {
    id: ACTION_TYPES.MINE_STONE,
    name: '挖掘石头',
    icon: '⛏️',
    description: '在岛上挖掘石头资源',
    category: ACTION_CATEGORIES.GATHERING,
    duration: 180000,
    cost: {},
    gain: {
      [RESOURCE_TYPES.STONE]: 10
    },
    unlocked: true,
    successMessage: '挖掘完成！获得了{amount}石头',
    startMessage: '开始挖掘石头...'
  },
  [ACTION_TYPES.BUILD_SHELTER]: {
    id: ACTION_TYPES.BUILD_SHELTER,
    name: '建造庇护所',
    icon: '🏠',
    description: '建造一个安全的住所',
    category: ACTION_CATEGORIES.BUILDING,
    duration: 300000,
    cost: {
      [RESOURCE_TYPES.WOOD]: 50,
      [RESOURCE_TYPES.STONE]: 30
    },
    gain: {},
    unlocked: true,
    successMessage: '庇护所建造完成！你现在有了一个安全的住所。',
    startMessage: '开始建造庇护所...',
    onComplete: 'unlockShelter'
  },
  [ACTION_TYPES.CRAFT_TOOLS]: {
    id: ACTION_TYPES.CRAFT_TOOLS,
    name: '制作工具',
    icon: '🔨',
    description: '制作更高效的生存工具',
    category: ACTION_CATEGORIES.CRAFTING,
    duration: 120000,
    cost: {
      [RESOURCE_TYPES.WOOD]: 20,
      [RESOURCE_TYPES.STONE]: 10
    },
    gain: {},
    unlocked: true,
    successMessage: '工具制作完成！你的工作效率提高了。',
    startMessage: '开始制作工具...',
    onComplete: 'unlockTools'
  }
};

export const getActionConfig = (actionId) => actionsConfig[actionId] || null;

export const getAllActions = () => Object.values(actionsConfig);

export const getActionsByCategory = (category) => {
  return Object.values(actionsConfig).filter(action => action.category === category);
};

export const getUnlockedActions = (unlockedIds = []) => {
  return Object.values(actionsConfig).filter(action => 
    action.unlocked || unlockedIds.includes(action.id)
  );
};
