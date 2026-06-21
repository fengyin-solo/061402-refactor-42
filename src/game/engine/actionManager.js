import { getActionConfig } from '../config/actions';

export class ActionManager {
  constructor(resourceManager, options = {}) {
    this.resourceManager = resourceManager;
    this.currentAction = null;
    this.actionTimer = null;
    this.listeners = new Set();
    this.actionHistory = [];
    this.completedActions = {};
    this.options = {
      onStart: null,
      onComplete: null,
      onError: null,
      ...options
    };
  }

  isBusy() {
    return this.currentAction !== null;
  }

  getCurrentAction() {
    return this.currentAction ? { ...this.currentAction } : null;
  }

  getProgress() {
    if (!this.currentAction || !this.currentAction.startTime) {
      return 0;
    }
    const elapsed = Date.now() - this.currentAction.startTime;
    const progress = Math.min(100, (elapsed / this.currentAction.duration) * 100);
    return Math.floor(progress);
  }

  canStartAction(actionId) {
    if (this.isBusy()) {
      return { can: false, reason: '正在执行其他行动' };
    }

    const config = getActionConfig(actionId);
    if (!config) {
      return { can: false, reason: '未知的行动' };
    }

    if (!config.unlocked && !this.completedActions[actionId]) {
      const unlocked = this.checkUnlockCondition(config);
      if (!unlocked) {
        return { can: false, reason: '该行动尚未解锁' };
      }
    }

    const canAfford = this.resourceManager.canAfford(config.cost);
    if (!canAfford) {
      return { can: false, reason: '资源不足' };
    }

    return { can: true, reason: '' };
  }

  checkUnlockCondition(config) {
    if (!config.unlockCondition) return true;
    
    const { type, value } = config.unlockCondition;
    
    switch (type) {
      case 'completedActions':
        return value.every(actionId => this.completedActions[actionId]);
      case 'resource':
        return this.resourceManager.getResource(value.resource) >= value.amount;
      default:
        return true;
    }
  }

  startAction(actionId) {
    const check = this.canStartAction(actionId);
    if (!check.can) {
      if (this.options.onError) {
        this.options.onError(check.reason);
      }
      return false;
    }

    const config = getActionConfig(actionId);
    
    this.resourceManager.removeResources(config.cost);

    this.currentAction = {
      id: actionId,
      name: config.name,
      duration: config.duration,
      startTime: Date.now(),
      config: config
    };

    if (this.options.onStart) {
      this.options.onStart(config);
    }

    this.actionTimer = setTimeout(() => {
      this.completeAction();
    }, config.duration);

    this.notifyListeners();
    return true;
  }

  completeAction() {
    if (!this.currentAction) return;

    const config = this.currentAction.config;
    
    const gains = {};
    for (const [resource, amount] of Object.entries(config.gain)) {
      this.resourceManager.addResource(resource, amount);
      gains[resource] = amount;
    }

    this.completedActions[config.id] = (this.completedActions[config.id] || 0) + 1;

    this.actionHistory.push({
      id: config.id,
      name: config.name,
      completedAt: Date.now(),
      gains
    });

    const completedAction = { ...this.currentAction, gains };
    this.currentAction = null;
    this.actionTimer = null;

    if (this.options.onComplete) {
      this.options.onComplete(config, gains);
    }

    if (config.onComplete && this.options[config.onComplete]) {
      this.options[config.onComplete]();
    }

    this.notifyListeners();
    return completedAction;
  }

  cancelAction() {
    if (!this.currentAction) return false;

    clearTimeout(this.actionTimer);
    const config = this.currentAction.config;
    
    for (const [resource, amount] of Object.entries(config.cost)) {
      this.resourceManager.addResource(resource, Math.floor(amount * 0.5));
    }

    this.currentAction = null;
    this.actionTimer = null;
    this.notifyListeners();
    return true;
  }

  reset() {
    if (this.actionTimer) {
      clearTimeout(this.actionTimer);
    }
    this.currentAction = null;
    this.actionTimer = null;
    this.actionHistory = [];
    this.completedActions = {};
    this.notifyListeners();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notifyListeners() {
    for (const listener of this.listeners) {
      try {
        listener({
          currentAction: this.getCurrentAction(),
          progress: this.getProgress(),
          isBusy: this.isBusy()
        });
      } catch (e) {
        console.error('Action listener error:', e);
      }
    }
  }
}
