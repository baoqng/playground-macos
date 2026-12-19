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
  winner,
}) => {
  const capitalizeColor = (color: Color): string => {
    return color[0].toUpperCase() + color.slice(1);
  };

  let message: string;

  if (isCheckmate) {
    const capitalizedWinner = winner !== null ? winner[0].toUpperCase() + winner.slice(1) : 'null';
    message = `Checkmate! ${capitalizedWinner} wins!`;
  } else if (isStalemate) {
    message = 'Stalemate! Game is a draw.';
  } else if (isCheck) {
    message = `${capitalizeColor(activeColor)} is in check!`;
  } else {
    message = `${capitalizeColor(activeColor)}'s turn`;
  }

  return (
    <div data-testid="game-status">
      {message}
    </div>
  );
};