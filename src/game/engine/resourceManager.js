import { getResourceConfig, getAllResourceTypes, getInitialResources } from '../config/resources';

export class ResourceManager {
  constructor(initialResources = null) {
    this.resources = initialResources || getInitialResources();
    this.listeners = new Set();
    this.decayTimers = {};
  }

  getResources() {
    return { ...this.resources };
  }

  getResource(type) {
    return this.resources[type] ?? 0;
  }

  setResource(type, amount) {
    const config = getResourceConfig(type);
    if (!config) return false;

    const finalAmount = config.max ? Math.min(amount, config.max) : Math.max(0, amount);
    this.resources[type] = finalAmount;
    this.notifyListeners();
    return true;
  }

  addResource(type, amount) {
    return this.setResource(type, this.resources[type] + amount);
  }

  removeResource(type, amount) {
    if (this.resources[type] < amount) {
      return false;
    }
    return this.setResource(type, this.resources[type] - amount);
  }

  addResources(resources) {
    const results = {};
    for (const [type, amount] of Object.entries(resources)) {
      results[type] = this.addResource(type, amount);
    }
    this.notifyListeners();
    return results;
  }

  removeResources(resources) {
    const canAfford = this.canAfford(resources);
    if (!canAfford) return false;

    for (const [type, amount] of Object.entries(resources)) {
      this.resources[type] -= amount;
    }
    this.notifyListeners();
    return true;
  }

  canAfford(costs) {
    for (const [type, amount] of Object.entries(costs)) {
      if ((this.resources[type] ?? 0) < amount) {
        return false;
      }
    }
    return true;
  }

  checkGameOver() {
    const criticalResources = ['food', 'water'];
    for (const type of criticalResources) {
      if (this.resources[type] <= 0) {
        return true;
      }
    }
    return false;
  }

  reset() {
    this.resources = getInitialResources();
    this.notifyListeners();
  }

  startDecay(onDecay = null) {
    this.stopDecay();

    const resourceTypes = getAllResourceTypes();
    
    const decayGroups = {};
    for (const type of resourceTypes) {
      const config = getResourceConfig(type);
      if (config.decayRate > 0 && config.decayInterval > 0) {
        const key = config.decayInterval;
        if (!decayGroups[key]) {
          decayGroups[key] = [];
        }
        decayGroups[key].push({ type, rate: config.decayRate });
      }
    }

    for (const [interval, items] of Object.entries(decayGroups)) {
      const timer = setInterval(() => {
        const decayed = [];
        for (const { type, rate } of items) {
          this.removeResource(type, rate);
          decayed.push({ type, amount: rate });
        }
        if (onDecay && typeof onDecay === 'function') {
          onDecay(decayed);
        }
        if (this.checkGameOver()) {
          this.stopDecay();
        }
      }, parseInt(interval, 10));
      
      this.decayTimers[interval] = timer;
    }
  }

  stopDecay() {
    for (const timer of Object.values(this.decayTimers)) {
      clearInterval(timer);
    }
    this.decayTimers = {};
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notifyListeners() {
    for (const listener of this.listeners) {
      try {
        listener(this.getResources());
      } catch (e) {
        console.error('Resource listener error:', e);
      }
    }
  }
}
