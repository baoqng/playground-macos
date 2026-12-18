// bloom-deps: react@^18
import React from 'react';

export interface NewGameButtonProps {
  onNewGame: () => void;
}

export const NewGameButton: React.FC<NewGameButtonProps> = (props) => {
  return (
    <button data-testid="new-game-button" onClick={props.onNewGame}>
      New Game
    </button>
  );
};