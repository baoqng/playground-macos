// bloom-deps: react@^18

import React from 'react';
import { Color } from '../types';

export interface GameStatusProps {
  activeColor: Color;
  gameOver: boolean;
  winner: Color | null;
  inCheck: Color | null;
}

function capitalize(color: Color): string {
  return color.charAt(0).toUpperCase() + color.slice(1);
}

export function GameStatus(props: GameStatusProps): JSX.Element {
  const { activeColor, gameOver, winner, inCheck } = props;

  if (gameOver) {
    if (winner !== null) {
      return (
        <div data-testid="game-status" className="game-status">
          <span data-testid="game-over-message">{capitalize(winner)} Wins!</span>
        </div>
      );
    } else {
      return (
        <div data-testid="game-status" className="game-status" />
      );
    }
  }

  const turnText = inCheck !== null
    ? `${capitalize(activeColor)}'s Turn - Check!`
    : `${capitalize(activeColor)}'s Turn`;

  return (
    <div data-testid="game-status" className="game-status">
      <span data-testid="turn-indicator">{turnText}</span>
    </div>
  );
}