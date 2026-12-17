// bloom-deps: react@^18
import React from 'react';

export interface NewGameButtonProps {
  onNewGame: () => void;
}

export const NewGameButton: React.FC<NewGameButtonProps> = ({ onNewGame }) => {
  return (
    <button
      data-testid="new-game-button"
      onClick={onNewGame}
      style={{
        padding: '10px 20px',
        fontSize: 16,
        cursor: 'pointer',
        margin: 10,
      }}
    >
      New Game
    </button>
  );
};