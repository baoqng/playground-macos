// bloom-deps: react@^18

import React from 'react';
import { GameState } from '../types';

export interface GameStatusProps {
  gameState: GameState;
  onNewGame: () => void;
}

export default function GameStatus(props: GameStatusProps): JSX.Element {
  const { gameState, onNewGame } = props;

  return (
    <div className="game-status">
      {gameState.gameOver ? (
        <div className="game-over-message">{gameState.gameOverMessage}</div>
      ) : (
        <>
          <div className="turn-indicator">
            {gameState.activeColor === 'red' ? 'Red' : 'Black'}'s turn
          </div>
          {gameState.isCheck && (
            <div className="check-warning">Check!</div>
          )}
        </>
      )}
      <button className="new-game-button" onClick={() => onNewGame()}>
        New Game
      </button>
    </div>
  );
}