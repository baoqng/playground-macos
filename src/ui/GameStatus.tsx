// bloom-deps: react@^18

import React from 'react';
import { Color } from '../types';

export interface GameStatusProps {
  activeColor: Color;
  inCheck: boolean;
  gameOver: boolean;
  message: string;
}

export const GameStatus: React.FC<GameStatusProps> = (props) => {
  const { activeColor, inCheck, gameOver, message } = props;

  return (
    <div className="game-status" data-testid="game-status">
      {gameOver ? (
        <p data-testid="game-over-message">{message}</p>
      ) : (
        <>
          <p data-testid="turn-indicator">
            {activeColor === 'red' ? 'Red' : 'Black'}'s turn
          </p>
          {inCheck && (
            <span className="check-warning" data-testid="check-warning">
              Check!
            </span>
          )}
        </>
      )}
    </div>
  );
};