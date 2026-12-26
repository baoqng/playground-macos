// bloom-deps: react@^18

import React from 'react';
import { GameState } from '../types';

export interface GameStatusBarProps {
  state: GameState;
  onNewGame: () => void;
}

export const GameStatusBar: React.FC<GameStatusBarProps> = ({ state, onNewGame }) => {
  const turnText = state.activeColor === 'red' ? "Red's turn" : "Black's turn";

  const winnerColor = state.activeColor === 'red' ? 'Black' : 'Red';

  return (
    <div className="status-bar">
      <div className="turn-indicator">{turnText}</div>
      {state.isCheck && !state.isCheckmate && !state.isStalemate && (
        <div className="check-indicator">Check!</div>
      )}
      {state.isCheckmate && (
        <div className="game-over-banner">{winnerColor} wins by checkmate!</div>
      )}
      {state.isStalemate && (
        <div className="game-over-banner">Draw by stalemate</div>
      )}
      <button className="new-game-button" onClick={onNewGame}>
        New Game
      </button>
    </div>
  );
};