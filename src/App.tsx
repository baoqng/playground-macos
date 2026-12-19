// bloom-deps: react@^18

import React, { useEffect } from 'react';
import { useGameReducer } from './hooks/useGameReducer';
import { GameStatus } from './ui/GameStatus';
import { Board } from './ui/Board';
import { NewGameButton } from './ui/NewGameButton';
import { injectStyles } from './ui/injectStyles';

export default function App(): React.JSX.Element {
  useEffect(() => {
    injectStyles();
  }, []);

  const { state, selectedPos, legalMovesForSelected, handleCellClick, resetGame } = useGameReducer();

  return (
    <div className="app-container">
      <GameStatus
        activeColor={state.activeColor}
        isCheck={state.isCheck}
        isCheckmate={state.isCheckmate}
        isStalemate={state.isStalemate}
        gameOver={state.gameOver}
        winner={state.winner}
      />
      <Board
        board={state.board}
        selectedPos={selectedPos}
        legalMoves={legalMovesForSelected}
        isCheck={state.isCheck}
        activeColor={state.activeColor}
        onCellClick={handleCellClick}
      />
      <NewGameButton onReset={resetGame} />
    </div>
  );
}