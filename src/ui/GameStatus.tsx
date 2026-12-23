// bloom-deps: react@^18

import React from 'react';
import { Color } from '../types';

export interface GameStatusProps {
  activeColor: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  gameOver: boolean;
  winner: Color | null;
}

export const GameStatus: React.FC<GameStatusProps> = ({
  activeColor,
  isCheck,
  isCheckmate,
  isStalemate,
  gameOver,
  winner,
}) => {
  const renderContent = () => {
    if (gameOver && isCheckmate) {
      const winnerName = winner === 'red' ? 'Red' : 'Black';
      return (
        <div className="status-gameover">
          {winnerName} wins by checkmate!
        </div>
      );
    }

    if (gameOver && isStalemate) {
      return (
        <div className="status-gameover">
          Game over — Stalemate!
        </div>
      );
    }

    if (!gameOver) {
      const activeColorName = activeColor === 'red' ? 'Red' : 'Black';
      return (
        <>
          <div className="status-turn">
            {activeColorName}'s turn
          </div>
          {isCheck && (
            <div className="status-check">
              Check!
            </div>
          )}
        </>
      );
    }

    return null;
  };

  return (
    <div data-testid="game-status" className="game-status">
      {renderContent()}
    </div>
  );
};