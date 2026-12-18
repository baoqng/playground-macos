// bloom-deps: react@^18

import React from 'react';
import { Color } from '../types';

export interface GameStatusProps {
  activeColor: Color;
  isCheck: boolean;
  isGameOver: boolean;
  winner: Color | null;
  gameOverReason: 'checkmate' | 'stalemate' | null;
}

export const GameStatus: React.FC<GameStatusProps> = ({
  activeColor,
  isCheck,
  isGameOver,
  winner,
  gameOverReason,
}) => {
  const capitalize = (color: Color): string =>
    color === 'red' ? 'Red' : 'Black';

  const opponent = (color: Color): string =>
    color === 'red' ? 'Black' : 'Red';

  if (isGameOver) {
    if (gameOverReason === 'checkmate' || gameOverReason === 'stalemate') {
      const winnerLabel =
        winner !== null ? capitalize(winner) : opponent(activeColor);
      const message = `${winnerLabel} wins by ${gameOverReason}!`;
      return <div data-testid="game-status">{message}</div>;
    }
    return <div data-testid="game-status" />;
  }

  const activeLabel = capitalize(activeColor);
  const turnText = isCheck
    ? `${activeLabel}'s turn - Check!`
    : `${activeLabel}'s turn`;

  return <div data-testid="game-status">{turnText}</div>;
};