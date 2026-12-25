// bloom-deps: react@^18

import React from 'react';
import { PieceColor } from '../types';

export interface GameStatusProps {
  activeColor: PieceColor;
  message: string;
  gameOver: boolean;
  onNewGame: () => void;
}

export function GameStatus(props: GameStatusProps): JSX.Element {
  const { activeColor, message, onNewGame } = props;
  const turnText = activeColor === 'red' ? "Red's turn" : "Black's turn";

  return (
    <div data-testid="game-status" className="game-status">
      <div data-testid="turn-indicator">{turnText}</div>
      {message !== '' && (
        <div data-testid="status-message" className="status-message">
          {message}
        </div>
      )}
      <button data-testid="new-game-button" onClick={() => onNewGame()}>
        New Game
      </button>
    </div>
  );
}