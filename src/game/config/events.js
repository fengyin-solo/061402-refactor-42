import { RESOURCE_TYPES } from './resources';

export const EVENT_TYPES = {
  EXPLORE_FOOD: 'exploreFood',
  EXPLORE_WOOD: 'exploreWood',
  EXPLORE_STONE: 'exploreStone',
  EXPLORE_DANGER: 'exploreDanger'
};

export const EVENT_CATEGORIES = {
  POSITIVE: 'positive',
  NEGATIVE: 'negative',
  NEUTRAL: 'neutral'
};

export const exploreEvents = [
  {
    id: EVENT_TYPES.EXPLORE_FOOD,
    type: EVENT_TYPES.EXPLORE_FOOD,
    name: '发现食物',
    category: EVENT_CATEGORIES.POSITIVE,
    weight: 30,
    icon: '🍓',
    effects: [
      {
        type: 'resource_gain',
        resource: RESOURCE_TYPES.FOOD,
        min: 10,
        max: 30
      }
    ],
    message: '探索发现了食物！获得{amount}食物',
    messageType: 'success'
  },
  {
    id: EVENT_TYPES.EXPLORE_WOOD,
    type: EVENT_TYPES.EXPLORE_WOOD,
    name: '发现木材',
    category: EVENT_CATEGORIES.POSITIVE,
    weight: 30,
    icon: '🪵',
    effects: [
      {
        type: 'resource_gain',
        resource: RESOURCE_TYPES.WOOD,
        min: 5,
        max: 20
      }
    ],
    message: '探索发现了木材！获得{amount}木材',
    messageType: 'success'
  },
  {
    id: EVENT_TYPES.EXPLORE_STONE,
    type: EVENT_TYPES.EXPLORE_STONE,
    name: '发现石头',
    category: EVENT_CATEGORIES.POSITIVE,
    weight: 20,
    icon: '🪨',
    effects: [
      {
        type: 'resource_gain',
        resource: RESOURCE_TYPES.STONE,
        min: 5,
        max: 15
      }
    ],
    message: '探索发现了石头！获得{amount}石头',
    messageType: 'success'
  },
  {
    id: EVENT_TYPES.EXPLORE_DANGER,
    type: EVENT_TYPES.EXPLORE_DANGER,
    name: '遭遇危险',
    category: EVENT_CATEGORIES.NEGATIVE,
    weight: 20,
    icon: '⚠️',
    effects: [
      {
        type: 'resource_loss',
        resource: RESOURCE_TYPES.FOOD,
        value: 10
      },
      {
        type: 'resource_loss',
        resource: RESOURCE_TYPES.WATER,
        value: 10
      }
    ],
    message: '探索遇到了危险！损失了10食物和10水',
    messageType: 'warning'
  }
];

export const getRandomEvent = (eventList = exploreEvents) => {
  const totalWeight = eventList.reduce((sum, event) => sum + event.weight, 0);
  let random = Math.random() * totalWeight;
  
  for (const event of eventList) {
    random -= event.weight;
    if (random <= 0) {
      return event;
    }
  }
  
  return eventList[eventList.length - 1];
};

export const getEventsByCategory = (category, eventList = exploreEvents) => {
  return eventList.filter(event => event.category === category);
};

export const getEventById = (eventId, eventList = exploreEvents) => {
  return eventList.find(event => event.id === eventId) || null;
};
