// bloom-deps: react@^18

import React from 'react';
import { useGameState } from './useGameState';
import { findGeneral } from './findGeneral';
import { GameStatus } from './ui/GameStatus';
import { GameBoard } from './ui/GameBoard';
import { NewGameButton } from './ui/NewGameButton';

export default function App(): JSX.Element {
  const {
    board,
    activeColor,
    selectedPos,
    legalMoves,
    isCheck,
    isCheckmate,
    isStalemate,
    gameOver,
    winner,
    handleSquareClick,
    handleNewGame,
  } = useGameState();

  const generalPositions = {
    red: findGeneral(board, 'red'),
    black: findGeneral(board, 'black'),
  };

  return (
    <div
      className="app"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '16px',
        fontFamily: 'sans-serif',
      }}
    >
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
        legalMoves={legalMoves}
        isCheck={isCheck}
        activeColor={activeColor}
        generalPositions={generalPositions}
        onSquareClick={handleSquareClick}
      />
      <NewGameButton onClick={handleNewGame} />
    </div>
  );
}