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
  const { activeColor, isCheck, isCheckmate, isStalemate, winner } = props;

  let message: string;

  if (isCheckmate) {
    message = `Checkmate! ${winner} wins!`;
  } else if (isStalemate) {
    message = `Stalemate! Game is a draw.`;
  } else if (isCheck) {
    message = `${activeColor} is in check! ${activeColor}'s turn.`;
  } else {
    message = `${activeColor}'s turn.`;
  }

  return (
    <div className="game-status" data-testid="game-status">
      {message}
    </div>
  );
};