import { getRandomEvent, exploreEvents } from '../config/events';
import { getResourceConfig } from '../config/resources';

export class EventManager {
  constructor(resourceManager, options = {}) {
    this.resourceManager = resourceManager;
    this.eventHistory = [];
    this.listeners = new Set();
    this.options = {
      onEvent: null,
      ...options
    };
  }

  triggerEvent(eventConfig) {
    if (!eventConfig) return null;

    const resolvedEffects = [];
    let message = eventConfig.message;

    for (const effect of eventConfig.effects) {
      const resolvedEffect = this.applyEffect(effect);
      resolvedEffects.push(resolvedEffect);

      if (resolvedEffect.amount !== undefined) {
        message = message.replace('{amount}', resolvedEffect.amount);
      }
    }

    const eventResult = {
      id: eventConfig.id,
      name: eventConfig.name,
      category: eventConfig.category,
      icon: eventConfig.icon,
      effects: resolvedEffects,
      message,
      messageType: eventConfig.messageType,
      timestamp: Date.now()
    };

    this.eventHistory.push(eventResult);

    if (this.options.onEvent && typeof this.options.onEvent === 'function') {
      this.options.onEvent(eventResult);
    }

    this.notifyListeners(eventResult);
    return eventResult;
  }

  applyEffect(effect) {
    const { type, resource, min, max, value } = effect;
    const result = { type, resource };

    switch (type) {
      case 'resource_gain': {
        const amount = value !== undefined ? value : this.randomBetween(min, max);
        this.resourceManager.addResource(resource, amount);
        result.amount = amount;
        result.operation = 'gain';
        break;
      }
      case 'resource_loss': {
        const amount = value !== undefined ? value : this.randomBetween(min, max);
        this.resourceManager.removeResource(resource, amount);
        result.amount = amount;
        result.operation = 'loss';
        break;
      }
      default:
        break;
    }

    return result;
  }

  triggerRandomEvent(eventList = exploreEvents) {
    const eventConfig = getRandomEvent(eventList);
    return this.triggerEvent(eventConfig);
  }

  randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  getEventHistory(limit = null) {
    const history = [...this.eventHistory].reverse();
    if (limit) {
      return history.slice(0, limit);
    }
    return history;
  }

  formatEventMessage(event) {
    return event.message;
  }

  reset() {
    this.eventHistory = [];
    this.notifyListeners(null);
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notifyListeners(event) {
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch (e) {
        console.error('Event listener error:', e);
      }
    }
  }
}
