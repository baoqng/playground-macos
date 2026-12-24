// bloom-deps: react@^18
import React from 'react';
import { Color } from '../types';

export interface GameStatusProps {
  activeColor: Color;
  inCheck: Color | null;
  gameOver: boolean;
  gameOverMessage: string;
}

export const GameStatus: React.FC<GameStatusProps> = ({
  activeColor,
  inCheck,
  gameOver,
  gameOverMessage,
}) => {
  return (
    <div data-testid="game-status">
      {gameOver ? (
        <span data-testid="game-over-message">{gameOverMessage}</span>
      ) : (
        <>
          <span data-testid="turn-indicator">
            {activeColor === 'red' ? "Red's turn" : "Black's turn"}
          </span>
          {inCheck !== null && (
            <span data-testid="check-indicator">Check!</span>
          )}
        </>
      )}
    </div>
  );
};