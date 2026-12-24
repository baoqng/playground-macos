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

export function GameStatus(props: GameStatusProps): JSX.Element {
  const { activeColor, redInCheck, blackInCheck, gameOver, gameResult } = props;

  return (
    <div className="game-status">
      {gameOver && gameResult !== null ? (
        <div className="game-over-message">{gameResult}</div>
      ) : (
        <>
          <div className="turn-indicator">
            {`Current turn: ${activeColor === 'red' ? 'Red' : 'Black'}`}
          </div>
          {redInCheck && (
            <div className="check-warning">Red is in check!</div>
          )}
          {blackInCheck && (
            <div className="check-warning">Black is in check!</div>
          )}
        </>
      )}
    </div>
  );
}