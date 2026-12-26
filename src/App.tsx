// bloom-deps: react@^18 react-dom@^18
import React from 'react';
import { useGameState } from './hooks/useGameState';
import { findGeneral } from './detection/findGeneral';
import { GameStatus } from './components/GameStatus';
import { GameBoard } from './components/GameBoard';
import type { Position } from './types';

const App: React.FC = () => {
  const {
    gameState,
    selectedPos,
    legalMovesForSelected,
    handleCellClick,
    handleNewGame,
  } = useGameState();

  const checkPos: Position | null = gameState.isCheck
    ? findGeneral(gameState.board, gameState.activeColor)
    : null;

  return (
    <div className="app">
      <h1 data-testid="app-title">Xiangqi</h1>
      <GameStatus
        activeColor={gameState.activeColor}
        isCheck={gameState.isCheck}
        isCheckmate={gameState.isCheckmate}
        isStalemate={gameState.isStalemate}
        gameOver={gameState.gameOver}
        winner={gameState.winner}
      />
      <GameBoard
        board={gameState.board}
        selectedPos={selectedPos}
        legalMoves={legalMovesForSelected}
        checkPos={checkPos}
        onCellClick={handleCellClick}
      />
      <button
        onClick={handleNewGame}
        data-testid="new-game-button"
        className="new-game-button"
      >
        New Game
      </button>
    </div>
  );
};

export default App;