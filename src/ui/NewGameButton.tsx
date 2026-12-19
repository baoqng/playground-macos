// bloom-deps: react@^18
import React from 'react';

export interface NewGameButtonProps {
  onReset: () => void;
}

export function NewGameButton(props: NewGameButtonProps): React.JSX.Element {
  return (
    <button className="new-game-btn" onClick={() => props.onReset()}>
      New Game
    </button>
  );
}