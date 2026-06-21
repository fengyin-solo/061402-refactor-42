import { ResourceManager } from './resourceManager';
import { ActionManager } from './actionManager';
import { EventManager } from './eventManager';

export class GameEngine {
  constructor(options = {}) {
    this.options = {
      onResourceChange: null,
      onActionStart: null,
      onActionComplete: null,
      onActionError: null,
      onEvent: null,
      onGameOver: null,
      onMessage: null,
      ...options
    };

    this.resourceManager = new ResourceManager();
    this.actionManager = new ActionManager(this.resourceManager, {
      onStart: this.handleActionStart.bind(this),
      onComplete: this.handleActionComplete.bind(this),
      onError: this.handleActionError.bind(this)
    });
    this.eventManager = new EventManager(this.resourceManager, {
      onEvent: this.handleEvent.bind(this)
    });

    this.messageLog = [];
    this.isGameOver = false;
    this.listeners = new Set();
  }

  init() {
    this.resourceManager.startDecay(this.handleResourceDecay.bind(this));
    this.addMessage('欢迎来到海岛生存游戏！');
    this.notifyListeners();
  }

  getState() {
    return {
      resources: this.resourceManager.getResources(),
      currentAction: this.actionManager.getCurrentAction(),
      actionProgress: this.actionManager.getProgress(),
      isBusy: this.actionManager.isBusy(),
      messageLog: [...this.messageLog],
      isGameOver: this.isGameOver
    };
  }

  getResources() {
    return this.resourceManager.getResources();
  }

  getResource(type) {
    return this.resourceManager.getResource(type);
  }

  startAction(actionId) {
    if (this.isGameOver) {
      this.addMessage('游戏已结束，请重新开始');
      return false;
    }
    return this.actionManager.startAction(actionId);
  }

  canStartAction(actionId) {
    return this.actionManager.canStartAction(actionId);
  }

  getCurrentAction() {
    return this.actionManager.getCurrentAction();
  }

  getActionProgress() {
    return this.actionManager.getProgress();
  }

  isBusy() {
    return this.actionManager.isBusy();
  }

  triggerRandomEvent(eventList) {
    if (this.isGameOver) return null;
    return this.eventManager.triggerRandomEvent(eventList);
  }

  triggerEvent(eventConfig) {
    if (this.isGameOver) return null;
    return this.eventManager.triggerEvent(eventConfig);
  }

  addMessage(content) {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    this.messageLog.push({ time, content });
    
    if (this.messageLog.length > 20) {
      this.messageLog.shift();
    }

    if (this.options.onMessage && typeof this.options.onMessage === 'function') {
      this.options.onMessage({ time, content });
    }

    this.notifyListeners();
  }

  getMessageLog() {
    return [...this.messageLog];
  }

  handleActionStart(actionConfig) {
    this.addMessage(actionConfig.startMessage || `开始${actionConfig.name}...`);
    
    if (this.options.onActionStart && typeof this.options.onActionStart === 'function') {
      this.options.onActionStart(actionConfig);
    }
  }

  handleActionComplete(actionConfig, gains) {
    let message = actionConfig.successMessage || `${actionConfig.name}完成！`;
    
    const gainEntries = Object.entries(gains);
    if (gainEntries.length > 0) {
      const gainText = gainEntries.map(([k, v]) => `${v}${k}`).join('、');
      message = message.replace('{amount}', gainText);
    }
    
    this.addMessage(message);
    
    if (this.options.onActionComplete && typeof this.options.onActionComplete === 'function') {
      this.options.onActionComplete(actionConfig, gains);
    }
  }

  handleActionError(reason) {
    this.addMessage(reason);
    
    if (this.options.onActionError && typeof this.options.onActionError === 'function') {
      this.options.onActionError(reason);
    }
  }

  handleEvent(eventResult) {
    this.addMessage(eventResult.message);
    
    if (this.options.onEvent && typeof this.options.onEvent === 'function') {
      this.options.onEvent(eventResult);
    }

    if (this.resourceManager.checkGameOver()) {
      this.handleGameOver();
    }
  }

  handleResourceDecay(decayed) {
    if (this.resourceManager.checkGameOver()) {
      this.handleGameOver();
    }
    this.notifyListeners();
  }

  handleGameOver() {
    if (this.isGameOver) return;
    
    this.isGameOver = true;
    this.resourceManager.stopDecay();
    this.actionManager.cancelAction();
    
    this.addMessage('你的食物或水耗尽了，游戏结束！');
    
    if (this.options.onGameOver && typeof this.options.onGameOver === 'function') {
      this.options.onGameOver();
    }
    
    this.notifyListeners();
  }

  resetGame() {
    this.resourceManager.reset();
    this.actionManager.reset();
    this.eventManager.reset();
    this.messageLog = [];
    this.isGameOver = false;
    
    this.addMessage('重新开始游戏！');
    this.resourceManager.startDecay(this.handleResourceDecay.bind(this));
    
    this.notifyListeners();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notifyListeners() {
    const state = this.getState();
    for (const listener of this.listeners) {
      try {
        listener(state);
      } catch (e) {
        console.error('Game listener error:', e);
      }
    }
  }

  destroy() {
    this.resourceManager.stopDecay();
    this.actionManager.cancelAction();
    this.listeners.clear();
  }
}
