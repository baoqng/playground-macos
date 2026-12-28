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

function capitalize(color: Color): string {
  return color.charAt(0).toUpperCase() + color.slice(1);
}

export const GameStatus: React.FC<GameStatusProps> = (props) => {
  const { activeColor, isCheck, isCheckmate, isStalemate, gameOver, winner } = props;

  if (isCheckmate && winner !== null) {
    return (
      <div className="game-status">
        <p data-testid="game-over-message">{capitalize(winner)} wins by checkmate!</p>
      </div>
    );
  }

  if (isStalemate) {
    return (
      <div className="game-status">
        <p data-testid="game-over-message">Draw by stalemate</p>
      </div>
    );
  }

  if (gameOver) {
    return <div className="game-status"></div>;
  }

  if (isCheck) {
    return (
      <div className="game-status">
        <p data-testid="check-warning">{capitalize(activeColor)} is in check!</p>
      </div>
    );
  }

  return (
    <div className="game-status">
      <p data-testid="turn-indicator">{capitalize(activeColor)}'s turn</p>
    </div>
  );
};