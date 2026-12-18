// bloom-deps: react@^18

import React from 'react';
import { Color } from '../types';

export interface GameStatusProps {
  activeColor: Color;
  gameOver: boolean;
  gameResult: string | null;
  redInCheck: boolean;
  blackInCheck: boolean;
}

export const GameStatus: React.FC<GameStatusProps> = ({
  activeColor,
  gameOver,
  gameResult,
  redInCheck,
  blackInCheck,
}) => {
  if (gameOver) {
    if (gameResult !== null) {
      return (
        <div data-testid="game-status" className="game-status">
          <div data-testid="game-over-message" className="game-over-message">
            {gameResult}
          </div>
        </div>
      );
    } else {
      return (
        <div data-testid="game-status" className="game-status" />
      );
    }
  }

  return (
    <div data-testid="game-status" className="game-status">
      <div data-testid="turn-indicator" className="turn-indicator">
        Current turn: {activeColor === 'red' ? 'Red' : 'Black'}
      </div>
      {redInCheck && (
        <div data-testid="check-warning" className="check-warning">
          Red is in check!
        </div>
      )}
      {blackInCheck && (
        <div data-testid="check-warning" className="check-warning">
          Black is in check!
        </div>
      )}
    </div>
  );
};