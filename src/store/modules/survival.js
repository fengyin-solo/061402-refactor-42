import { defineStore } from 'pinia';
import { GameEngine } from '../../game/engine/gameEngine';
import { getAllActions } from '../../game/config/actions';
import { getResourceConfig, getAllResourceTypes } from '../../game/config/resources';
import { exploreEvents } from '../../game/config/events';

export default defineStore('survival', {
  state: () => ({
    gameEngine: null,
    resources: {},
    currentAction: null,
    actionProgress: 0,
    isBusy: false,
    messageLog: [],
    isGameOver: false,
    mapGrid: [
      { type: 'forest', icon: '🌳', explored: true },
      { type: 'forest', icon: '🌳', explored: true },
      { type: 'mountain', icon: '🏔️', explored: false },
      { type: 'ocean', icon: '🌊', explored: false },
      { type: 'camp', icon: '🏠', explored: true },
      { type: 'forest', icon: '🌳', explored: false },
      { type: 'ocean', icon: '🌊', explored: false },
      { type: 'mountain', icon: '🏔️', explored: false },
      { type: 'forest', icon: '🌳', explored: false }
    ]
  }),

  getters: {
    actionsList: () => {
      return getAllActions();
    },
    resourceTypes: () => {
      return getAllResourceTypes();
    },
    getResourceInfo: () => (type) => {
      return getResourceConfig(type);
    }
  },

  actions: {
    initGame() {
      if (this.gameEngine) {
        this.gameEngine.destroy();
      }

      this.gameEngine = new GameEngine({
        onGameOver: () => {
          this.isGameOver = true;
        }
      });

      this.gameEngine.subscribe((state) => {
        this.resources = state.resources;
        this.currentAction = state.currentAction;
        this.actionProgress = state.actionProgress;
        this.isBusy = state.isBusy;
        this.messageLog = state.messageLog;
        this.isGameOver = state.isGameOver;
      });

      this.gameEngine.init();
    },

    startAction(actionId) {
      if (!this.gameEngine) return false;
      return this.gameEngine.startAction(actionId);
    },

    canStartAction(actionId) {
      if (!this.gameEngine) return { can: false, reason: '游戏未初始化' };
      return this.gameEngine.canStartAction(actionId);
    },

    exploreCell(index) {
      if (!this.gameEngine) return null;
      if (this.isBusy) {
        return { success: false, reason: '正在执行其他行动' };
      }

      const cell = this.mapGrid[index];
      if (cell.explored) {
        return { success: false, reason: 'already_explored' };
      }

      cell.explored = true;
      const eventResult = this.gameEngine.triggerRandomEvent(exploreEvents);
      
      return {
        success: true,
        event: eventResult,
        cell
      };
    },

    addMessage(content) {
      if (!this.gameEngine) return;
      this.gameEngine.addMessage(content);
    },

    resetGame() {
      if (!this.gameEngine) {
        this.initGame();
        return;
      }

      this.mapGrid = [
        { type: 'forest', icon: '🌳', explored: true },
        { type: 'forest', icon: '🌳', explored: true },
        { type: 'mountain', icon: '🏔️', explored: false },
        { type: 'ocean', icon: '🌊', explored: false },
        { type: 'camp', icon: '🏠', explored: true },
        { type: 'forest', icon: '🌳', explored: false },
        { type: 'ocean', icon: '🌊', explored: false },
        { type: 'mountain', icon: '🏔️', explored: false },
        { type: 'forest', icon: '🌳', explored: false }
      ];

      this.gameEngine.resetGame();
    },

    destroyGame() {
      if (this.gameEngine) {
        this.gameEngine.destroy();
        this.gameEngine = null;
      }
    }
  }
});
