// bloom-deps: react@^18

import React from 'react';
import { Color } from '../types';

export interface StatusBarProps {
  activeColor: Color;
  inCheck: Color | null;
  gameOver: boolean;
  gameOverMessage: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  activeColor,
  inCheck,
  gameOver,
  gameOverMessage,
}) => {
  const containerStyle: React.CSSProperties = {
    padding: '10px',
    fontSize: '20px',
    fontWeight: 'bold',
    textAlign: 'center',
  };

  const capitalizedColor =
    activeColor.charAt(0).toUpperCase() + activeColor.slice(1);

  const turnText = inCheck !== null
    ? `${capitalizedColor}'s turn - Check!`
    : `${capitalizedColor}'s turn`;

  return (
    <div data-testid="status-bar" style={containerStyle}>
      {gameOver ? (
        <span data-testid="game-over-message">{gameOverMessage}</span>
      ) : (
        <span data-testid="turn-indicator">{turnText}</span>
      )}
    </div>
  );
};