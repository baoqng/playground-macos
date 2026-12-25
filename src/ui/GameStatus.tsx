// bloom-deps: react@^18
import React from 'react';
import { GameState } from '../types';

export function GameStatus(props: { gameState: GameState }): JSX.Element {
  const { gameState } = props;

  return (
    <div data-testid="game-status">
      {gameState.isCheckmate && (
        <span data-testid="checkmate-message">
          {`Checkmate! ${gameState.winner === 'red' ? 'Red' : 'Black'} wins!`}
        </span>
      )}
      {!gameState.isCheckmate && gameState.isStalemate && (
        <span data-testid="stalemate-message">
          Stalemate! The game is a draw.
        </span>
      )}
      {!gameState.isCheckmate && !gameState.isStalemate && gameState.isCheck && (
        <span data-testid="check-message">
          {`${gameState.activeColor === 'red' ? 'Red' : 'Black'} is in check!`}
        </span>
      )}
      {!gameState.gameOver && (
        <span data-testid="turn-indicator">
          {`Current turn: ${gameState.activeColor === 'red' ? 'Red' : 'Black'}`}
        </span>
      )}
    </div>
  );
}