// bloom-deps: react@^18

import React from 'react';
import { Color } from '../types';

export interface GameStatusProps {
  activeColor: Color;
  redInCheck: boolean;
  blackInCheck: boolean;
  gameOver: boolean;
  gameResult: string | null;
}

export const GameStatus: React.FC<GameStatusProps> = (props) => {
  const { activeColor, redInCheck, blackInCheck, gameOver, gameResult } = props;

  return (
    <div data-testid="game-status">
      {gameOver && gameResult !== null ? (
        <h2>{gameResult}</h2>
      ) : (
        <>
          <p>{activeColor === 'red' ? "Red's turn" : "Black's turn"}</p>
          {activeColor === 'red' && redInCheck && <p>Red is in check!</p>}
          {activeColor === 'black' && blackInCheck && <p>Black is in check!</p>}
        </>
      )}
    </div>
  );
};