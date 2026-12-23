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

export const GameStatus: React.FC<GameStatusProps> = (props) => {
  const { activeColor, isCheck, isCheckmate, isStalemate, gameOver, winner } = props;

  let content: React.ReactElement | null = null;

  if (gameOver) {
    if (isCheckmate) {
      const winnerName = winner === 'red' ? 'Red' : 'Black';
      content = (
        <p data-testid="game-over-message">
          {`Checkmate! ${winnerName} wins!`}
        </p>
      );
    } else if (isStalemate) {
      content = (
        <p data-testid="game-over-message">
          Stalemate! The game is a draw.
        </p>
      );
    } else {
      content = null;
    }
  } else {
    if (isCheck) {
      const colorName = activeColor === 'red' ? 'Red' : 'Black';
      content = (
        <p data-testid="check-message">
          {`${colorName} is in check!`}
        </p>
      );
    } else {
      const colorName = activeColor === 'red' ? 'Red' : 'Black';
      content = (
        <p data-testid="turn-message">
          {`${colorName}'s turn`}
        </p>
      );
    }
  }

  return (
    <div className="game-status" data-testid="game-status">
      {content}
    </div>
  );
};