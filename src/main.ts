// bloom-deps:
import { createGameController } from './ui/createGameController';

export function initApp(): void {
  if (!document.body) {
    throw new Error('document.body is null or undefined');
  }

  let appRoot = document.getElementById('app');

  if (!appRoot) {
    appRoot = document.createElement('div');
    appRoot.id = 'app';
    document.body.appendChild(appRoot);
  }

  createGameController(appRoot);
}