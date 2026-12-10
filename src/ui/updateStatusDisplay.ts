// bloom-deps:
import { GameState, Color } from '../types';

function capitalize(color: Color): string {
  return color.charAt(0).toUpperCase() + color.slice(1);
}

function opposite(color: Color): Color {
  return color === 'white' ? 'black' : 'white';
}

export function updateStatusDisplay(statusElement: HTMLDivElement, state: GameState): void {
  try {
    const { status, turn } = state;

    if (status === 'checkmate') {
      const winner = opposite(turn);
      statusElement.textContent = `Checkmate! ${capitalize(winner)} wins!`;
    } else if (status === 'stalemate') {
      statusElement.textContent = 'Stalemate! Game is a draw.';
    } else if (status === 'check') {
      statusElement.textContent = `${capitalize(turn)} is in check. ${capitalize(turn)} to move.`;
    } else if (status === 'playing') {
      statusElement.textContent = `${capitalize(turn)} to move.`;
    }
  } catch (error) {
    throw new Error(`updateStatusDisplay failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}