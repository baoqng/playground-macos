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
  let statusMessage: string;
  let showCheckWarning: boolean = false;

  if (isCheckmate) {
    if (winner === 'red') {
      statusMessage = 'Red wins by checkmate!';
    } else if (winner === 'black') {
      statusMessage = 'Black wins by checkmate!';
    } else {
      statusMessage = '';
    }
  } else if (isStalemate) {
    statusMessage = 'Draw by stalemate!';
  } else {
    statusMessage = activeColor === 'red' ? "Red's turn" : "Black's turn";
    showCheckWarning = isCheck;
  }

  return (
    <div data-testid="game-status" className="game-status">
      <p data-testid="status-message">{statusMessage}</p>
      {showCheckWarning && (
        <span data-testid="check-warning" className="check-warning">
          Check!
        </span>
      )}
    </div>
  );
};