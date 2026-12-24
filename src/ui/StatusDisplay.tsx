// bloom-deps: react@^18

import React from 'react';
import { Color, GameStatus } from '../types';

export interface StatusDisplayProps {
  activeColor: Color;
  status: GameStatus;
  isInCheck: boolean;
}

function capitalize(color: Color): string {
  return color.charAt(0).toUpperCase() + color.slice(1);
}

export const StatusDisplay: React.FC<StatusDisplayProps> = ({ activeColor, status, isInCheck }) => {
  let message: string;
  let className: string;

  if (status === 'red_wins') {
    message = 'Checkmate! Red wins!';
    className = 'status-display game-over';
  } else if (status === 'black_wins') {
    message = 'Checkmate! Black wins!';
    className = 'status-display game-over';
  } else if (status === 'draw') {
    message = 'Stalemate! Game is a draw.';
    className = 'status-display game-over';
  } else {
    if (isInCheck) {
      message = `${capitalize(activeColor)}'s turn - CHECK!`;
    } else {
      message = `${capitalize(activeColor)}'s turn`;
    }
    className = 'status-display';
  }

  return <div className={className}>{message}</div>;
};