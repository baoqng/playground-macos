// bloom-deps: react@^18

import React from 'react';
import { Color } from '../types';

export interface GameStatusProps {
  activeColor: Color;
  status: 'playing' | 'red_wins' | 'black_wins' | 'draw';
  isInCheck: boolean;
  onNewGame: () => void;
}

export const GameStatus: React.FC<GameStatusProps> = (props) => {
  const { activeColor, status, isInCheck, onNewGame } = props;

  return (
    <div data-testid="game-status">
      {status === 'playing' && (
        <>
          <div data-testid="turn-indicator">
            {activeColor === 'red' ? "Red's Turn" : "Black's Turn"}
          </div>
          {isInCheck && (
            <div data-testid="check-indicator">Check!</div>
          )}
        </>
      )}
      {status === 'red_wins' && (
        <div data-testid="game-result">Red Wins!</div>
      )}
      {status === 'black_wins' && (
        <div data-testid="game-result">Black Wins!</div>
      )}
      {status === 'draw' && (
        <div data-testid="game-result">Draw!</div>
      )}
      <button data-testid="new-game-button" onClick={onNewGame}>
        New Game
      </button>
    </div>
  );
};