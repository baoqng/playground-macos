// bloom-deps: react@^18

import React from 'react';
import { GameState } from '../types';

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function GameStatus(props: { gameState: GameState }): JSX.Element {
  const { gameState } = props;

  let message: string;

  if (gameState.isCheckmate) {
    message = `Checkmate! ${capitalize(gameState.winner!)} wins!`;
  } else if (gameState.isStalemate) {
    message = "Stalemate! It's a draw!";
  } else if (gameState.isCheck) {
    message = `${capitalize(gameState.activeColor)}'s turn - CHECK!`;
  } else {
    message = `${capitalize(gameState.activeColor)}'s turn`;
  }

  return <div data-testid="game-status">{message}</div>;
}