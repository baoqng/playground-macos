// bloom-deps:
import { ChessGame, GameStatus } from '../game/ChessGame';
import { Color } from '../types';

export function updateStatusBar(statusBarElement: HTMLElement, game: ChessGame): void {
  if (statusBarElement === null || statusBarElement === undefined) {
    throw new TypeError('statusBarElement must not be null or undefined');
  }
  if (!('textContent' in statusBarElement)) {
    throw new TypeError('statusBarElement must have a textContent property');
  }

  if (game === null || game === undefined) {
    throw new TypeError('game must not be null or undefined');
  }
  if (typeof game.getStatus !== 'function' || typeof game.getState !== 'function') {
    throw new TypeError('game must have getStatus() and getState() methods');
  }

  const status: GameStatus = game.getStatus();
  const state = game.getState();
  const activeColor = state.activeColor;

  if (activeColor !== Color.White && activeColor !== Color.Black) {
    throw new Error(`Invalid activeColor: ${activeColor}. Must be Color.White or Color.Black.`);
  }

  const activeColorCapitalized = activeColor === Color.White ? 'White' : 'Black';
  const opponentColorCapitalized = activeColor === Color.White ? 'Black' : 'White';

  switch (status) {
    case 'checkmate':
      statusBarElement.textContent = `${activeColorCapitalized} is checkmated! ${opponentColorCapitalized} wins!`;
      break;
    case 'stalemate':
      statusBarElement.textContent = 'Stalemate! Game is a draw.';
      break;
    case 'check':
      statusBarElement.textContent = `${activeColorCapitalized} to move — Check!`;
      break;
    case 'playing':
      statusBarElement.textContent = `${activeColorCapitalized} to move`;
      break;
    default: {
      const exhaustiveCheck: never = status;
      throw new Error(`Unknown game status: ${exhaustiveCheck}`);
    }
  }
}