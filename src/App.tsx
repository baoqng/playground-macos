// bloom-deps: react@^18

import React from 'react';
import { useGameState } from './useGameState';
import { GameStatus } from './ui/GameStatus';
import { Board } from './ui/Board';
import { NewGameButton } from './ui/NewGameButton';

const App: React.FC = () => {
  const {
    gameState,
    selectedPos,
    legalMovesForSelected,
    handleSquareClick,
    handleNewGame,
  } = useGameState();

  return (
    <div className="app">
      <GameStatus
        activeColor={gameState.activeColor}
        isCheck={gameState.isCheck}
        isGameOver={gameState.isGameOver}
        winner={gameState.winner}
        gameOverReason={gameState.gameOverReason}
      />
      <Board
        board={gameState.board}
        selectedPos={selectedPos}
        legalMoves={legalMovesForSelected}
        isCheck={gameState.isCheck}
        activeColor={gameState.activeColor}
        checkColor={gameState.isCheck ? gameState.activeColor : null}
        onSquareClick={handleSquareClick}
      />
      <NewGameButton onNewGame={handleNewGame} />
    </div>
  );
};

export default App;