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

  const capitalize = (color: Color): string =>
    color.charAt(0).toUpperCase() + color.slice(1);

  let message: string;

  if (isCheckmate) {
    message = `${capitalize(winner as Color)} wins by checkmate!`;
  } else if (isStalemate) {
    message = 'Draw by stalemate';
  } else if (isCheck) {
    message = `${capitalize(activeColor)} is in check!`;
  } else {
    message = `${capitalize(activeColor)}'s turn`;
  }

  const className = gameOver ? 'game-status game-over-overlay' : 'game-status';

  return <div className={className}>{message}</div>;
};