// bloom-deps: react@^18

import React from 'react';
import { Color } from '../types';

export interface GameStatusProps {
  activeColor: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  winner: Color | null;
}

export const GameStatus: React.FC<GameStatusProps> = ({
  activeColor,
  isCheck,
  isCheckmate,
  isStalemate,
  winner,
}) => {
  let message: string;

  if (isCheckmate) {
    const winnerName = winner === 'red' ? 'Red' : 'Black';
    message = `Checkmate! ${winnerName} wins!`;
  } else if (isStalemate) {
    message = 'Stalemate! Game is a draw.';
  } else if (isCheck) {
    const colorName = activeColor === 'red' ? 'Red' : 'Black';
    message = `${colorName} is in check! ${colorName}'s turn.`;
  } else {
    const colorName = activeColor === 'red' ? 'Red' : 'Black';
    message = `${colorName}'s turn.`;
  }

  return <div data-testid="game-status">{message}</div>;
};