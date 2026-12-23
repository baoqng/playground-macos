// bloom-deps: react@^18

import React from 'react';
import { useGameState } from './hooks/useGameState';
import { GameStatus } from './ui/GameStatus';
import { GameBoard } from './ui/GameBoard';

export const App: React.FC = () => {
  const { state, selectedPos, legalMoves, handleCellClick, resetGame } = useGameState();

  return (
    <div className="app" data-testid="app">
      <h1>Chinese Chess (Xiangqi)</h1>
      <GameStatus
        activeColor={state.activeColor}
        isCheck={state.isCheck}
        isCheckmate={state.isCheckmate}
        isStalemate={state.isStalemate}
        gameOver={state.gameOver}
        winner={state.winner}
      />
      <GameBoard
        board={state.board}
        selectedPos={selectedPos}
        legalMoves={legalMoves}
        isCheck={state.isCheck}
        activeColor={state.activeColor}
        onCellClick={handleCellClick}
      />
      <button
        className="new-game-btn"
        data-testid="new-game-btn"
        onClick={() => resetGame()}
      >
        New Game
      </button>
    </div>
  );
};