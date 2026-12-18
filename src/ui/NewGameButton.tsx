// bloom-deps: react@^18

import React from 'react';

export interface NewGameButtonProps {
  onReset: () => void;
}

export const NewGameButton: React.FC<NewGameButtonProps> = ({ onReset }) => {
  return (
    <button
      data-testid="new-game-button"
      className="new-game-button"
      onClick={() => onReset()}
    >
      New Game
    </button>
  );
};