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
  return color === 'red' ? 'Red' : 'Black';
}

export function GameStatus(props: GameStatusProps): React.JSX.Element {
  const { activeColor, isCheck, isCheckmate, isStalemate, gameOver, winner } = props;

  if (isCheckmate) {
    const winnerName = capitalize(winner as Color);
    return (
      <div className="game-status game-over">
        {winnerName} wins by checkmate!
      </div>
    );
  }

  if (isStalemate) {
    return (
      <div className="game-status game-over">
        Draw by stalemate!
      </div>
    );
  }

  if (isCheck) {
    const activeColorName = capitalize(activeColor);
    return (
      <div className="game-status">
        {activeColorName} is in check!
      </div>
    );
  }

  const activeColorName = capitalize(activeColor);
  return (
    <div className="game-status">
      {activeColorName}'s turn
    </div>
  );
}