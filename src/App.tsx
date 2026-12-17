// bloom-deps: react@^18
import React from 'react';
import { useGameState } from './hooks/useGameState';
import { Board } from './ui/Board';
import { StatusBar } from './ui/StatusBar';
import { NewGameButton } from './ui/NewGameButton';

const App: React.FC = (): React.ReactElement => {
  const { gameState, selectedPos, legalMovesForSelected, handleCellClick, handleNewGame } = useGameState();

  return (
    <div
      data-testid="app"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '20px',
        fontFamily: 'sans-serif',
      }}
    >
      <StatusBar
        activeColor={gameState.activeColor}
        inCheck={gameState.inCheck}
        gameOver={gameState.gameOver}
        gameOverMessage={gameState.gameOverMessage}
      />
      <Board
        board={gameState.board}
        selectedPos={selectedPos}
        legalMoves={legalMovesForSelected}
        inCheck={gameState.inCheck}
        onCellClick={handleCellClick}
      />
      <NewGameButton onNewGame={handleNewGame} />
    </div>
  );
};

export default App;