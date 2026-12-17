// bloom-deps: react@^18
import React from 'react';
import { useGameState } from './hooks/useGameState';
import { GameStatus } from './ui/GameStatus';
import { GameBoard } from './ui/GameBoard';
import { NewGameButton } from './ui/NewGameButton';

const App: React.FC = (): React.ReactElement => {
  const {
    board,
    activeColor,
    selectedPos,
    legalMoveTargets,
    isCheck,
    isCheckmate,
    isStalemate,
    gameOver,
    winner,
    generalInCheckPos,
    handleCellClick,
    handleNewGame,
  } = useGameState();

  return (
    <div className="app-container">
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
        legalMoveTargets={legalMoveTargets}
        generalInCheckPos={generalInCheckPos}
        onCellClick={handleCellClick}
      />
      <NewGameButton onNewGame={handleNewGame} />
    </div>
  );
};

export default App;