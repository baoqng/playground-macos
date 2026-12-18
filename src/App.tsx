// bloom-deps: react@^18
import React from 'react';
import { useGameState } from './hooks/useGameState';
import { Board } from './ui/Board';
import { GameStatus } from './ui/GameStatus';
import { NewGameButton } from './ui/NewGameButton';

const App: React.FC = (): React.ReactElement => {
  const { state, selectedPos, legalMoveTargets, handleCellClick, resetGame } = useGameState();

  return (
    <div className="app" data-testid="app">
      <h1>Xiangqi</h1>
      <GameStatus
        activeColor={state.activeColor}
        gameOver={state.gameOver}
        gameResult={state.gameResult}
        redInCheck={state.redInCheck}
        blackInCheck={state.blackInCheck}
      />
      <Board
        board={state.board}
        selectedPos={selectedPos}
        legalMoveTargets={legalMoveTargets}
        redInCheck={state.redInCheck}
        blackInCheck={state.blackInCheck}
        onCellClick={handleCellClick}
      />
      <NewGameButton onReset={resetGame} />
    </div>
  );
};

export default App;