// bloom-deps: react@^18
import React from 'react';

export interface NewGameButtonProps {
  onClick: () => void;
}

export const NewGameButton: React.FC<NewGameButtonProps> = ({ onClick }) => {
  return (
    <button
      className="new-game-button"
      data-testid="new-game-button"
      onClick={() => onClick()}
    >
      New Game
    </button>
  );
};