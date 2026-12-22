// bloom-deps: react@^18

import React from 'react';
import { Color } from '../types';

export interface StatusBarProps {
  activeColor: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  onNewGame: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  activeColor,
  isCheck,
  isCheckmate,
  isStalemate,
  onNewGame,
}) => {
  const capitalize = (s: string): string =>
    s.charAt(0).toUpperCase() + s.slice(1);

  const getStatusMessage = (): string => {
    if (isCheckmate) {
      const winner = activeColor === 'red' ? 'Black' : 'Red';
      return `Checkmate! ${winner} wins!`;
    }
    if (isStalemate) {
      return 'Stalemate! The game is a draw.';
    }
    if (isCheck) {
      return `${capitalize(activeColor)} is in check!`;
    }
    return `${capitalize(activeColor)}'s turn`;
  };

  return (
    <div
      data-testid="status-bar"
      style={{ padding: '10px', textAlign: 'center', fontSize: '20px' }}
    >
      <p data-testid="status-message">{getStatusMessage()}</p>
      <button
        data-testid="new-game-button"
        onClick={onNewGame}
        style={{
          padding: '8px 16px',
          fontSize: '16px',
          cursor: 'pointer',
          marginTop: '10px',
        }}
      >
        New Game
      </button>
    </div>
  );
};