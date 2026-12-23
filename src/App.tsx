// bloom-deps: react@^18
import React from 'react';
import { useGameState } from './hooks/useGameState';
import { GameBoard } from './ui/GameBoard';
import { GameStatus } from './ui/GameStatus';
import { NewGameButton } from './ui/NewGameButton';

export const App: React.FC = () => {
  const {
    board,
    activeColor,
    selectedPos,
    legalMovesForSelected,
    isCheck,
    isCheckmate,
    isStalemate,
    gameOver,
    winner,
    handleCellClick,
    resetGame,
  } = useGameState();

  return (
    <div data-testid="app-container" className="app-container">
      <GameStatus
        activeColor={activeColor}
        isCheck={isCheck}
        isCheckmate={isCheckmate}
        isStalemate={isStalemate}
        gameOver={gameOver}
        winner={winner}
      />
      <GameBoard
        board={board}
        selectedPos={selectedPos}
        legalMovesForSelected={legalMovesForSelected}
        isCheck={isCheck}
        activeColor={activeColor}
        onCellClick={handleCellClick}
      />
      <NewGameButton onReset={resetGame} />
    </div>
  );
};