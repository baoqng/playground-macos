// bloom-deps: react@^18

import React, { useEffect } from 'react';
import { useGameState } from './hooks/useGameState';
import { injectStyles } from './ui/styles';
import { GameBoard } from './ui/GameBoard';
import { GameStatus } from './ui/GameStatus';

function App(): React.ReactElement {
  const {
    gameState,
    selectedPos,
    legalMovesForSelected,
    handleCellClick,
    resetGame,
  } = useGameState();

  useEffect(() => {
    injectStyles();
  }, []);

  return (
    <div className="app" data-testid="app">
      <h1 data-testid="title">Xiangqi</h1>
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
        checkedGeneralPos={gameState.checkedGeneralPos}
        onCellClick={handleCellClick}
      />
      <button
        className="new-game-btn"
        data-testid="new-game-btn"
        onClick={resetGame}
      >
        New Game
      </button>
    </div>
  );
}

export default App;