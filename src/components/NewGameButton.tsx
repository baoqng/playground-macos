// bloom-deps: react@^18

import React from 'react';

export function NewGameButton(props: { onReset: () => void }): JSX.Element {
  return (
    <button
      data-testid="new-game-button"
      className="new-game-button"
      onClick={props.onReset}
    >
      New Game
    </button>
  );
}