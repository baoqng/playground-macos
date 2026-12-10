// bloom-deps:
import { GameStatus, Color } from '../types';

export function updateStatusElement(statusEl: HTMLElement, status: GameStatus, activeColor: Color): void {
  const capitalize = (color: Color): string =>
    color.charAt(0).toUpperCase() + color.slice(1);

  const oppositeColor = (color: Color): Color =>
    color === 'white' ? 'black' : 'white';

  const activeCapitalized = capitalize(activeColor);

  switch (status) {
    case GameStatus.CHECKMATE: {
      const winner = capitalize(oppositeColor(activeColor));
      statusEl.textContent = `Checkmate! ${winner} wins!`;
      break;
    }
    case GameStatus.STALEMATE: {
      statusEl.textContent = 'Stalemate! Game is a draw.';
      break;
    }
    case GameStatus.CHECK: {
      statusEl.textContent = `${activeCapitalized} is in check. ${activeCapitalized} to move.`;
      break;
    }
    case GameStatus.ACTIVE:
    default: {
      statusEl.textContent = `${activeCapitalized} to move.`;
      break;
    }
  }
}