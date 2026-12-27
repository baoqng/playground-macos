// bloom-deps: react@^18

import React from 'react';
import { GameState } from '../types';

export interface StatusBarProps {
  state: GameState;
  onNewGame: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({ state, onNewGame }) => {
  const turnText = state.activeColor === 'red' ? "Red's Turn" : "Black's Turn";

  const showCheckIndicator = state.isCheck === true && state.gameOver === false;

  let gameOverText = '';
  if (state.gameOver) {
    if (state.isCheckmate === true && (state.winner === 'red' || state.winner === 'black')) {
      gameOverText = state.winner === 'red' ? 'Red Wins!' : 'Black Wins!';
    } else if (state.isStalemate === true) {
      gameOverText = 'Draw';
    } else {
      gameOverText = '';
    }
  }

  const handleNewGame = () => {
    onNewGame();
  };

  return (
    <div data-testid="status-bar" className="status-bar">
      <div data-testid="turn-indicator">{turnText}</div>
      {showCheckIndicator && (
        <div data-testid="check-indicator">Check!</div>
      )}
      {state.gameOver && (
        <div data-testid="game-over-banner" className="game-over-banner">
          {gameOverText}
        </div>
      )}
      <button data-testid="new-game-button" onClick={handleNewGame}>
        New Game
      </button>
    </div>
  );
};