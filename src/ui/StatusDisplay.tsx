// bloom-deps: react@^18

import React from 'react';
import { GameState } from '../types';

const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export function StatusDisplay(props: { state: GameState }): JSX.Element {
  const { state } = props;

  let message: string;

  if (state.status === 'redWins') {
    message = 'Red Wins! Checkmate!';
  } else if (state.status === 'blackWins') {
    message = 'Black Wins! Checkmate!';
  } else if (state.status === 'draw') {
    message = 'Draw! Stalemate.';
  } else if (state.isInCheck) {
    message = `${capitalize(state.activeColor)}'s turn - CHECK!`;
  } else {
    message = `${capitalize(state.activeColor)}'s turn`;
  }

  return <div className="status-display">{message}</div>;
}