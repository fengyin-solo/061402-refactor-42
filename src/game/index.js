export * from './config';
export * from './engine';

import { GameEngine } from './engine/gameEngine';

export const createGameEngine = (options = {}) => {
  return new GameEngine(options);
};
