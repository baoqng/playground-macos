// bloom-deps: react@^18

import React from 'react';
import { useGameState } from './hooks/useGameState';
import { GameStatus } from './components/GameStatus';
import { GameBoard } from './components/GameBoard';
import { NewGameButton } from './components/NewGameButton';

const css = `
.app {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: sans-serif;
  padding: 20px;
}
.board {
  display: grid;
  grid-template-columns: repeat(9, 60px);
  grid-template-rows: repeat(10, 60px);
  border: 2px solid #333;
}
.cell {
  width: 60px;
  height: 60px;
  border: 1px solid #333;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: #f0d9b5;
  box-sizing: border-box;
}
.cell.selected {
  background-color: #aaf;
}
.cell.legal-target {
  background-color: #bfb;
}
.cell.in-check {
  background-color: #f66;
}
.piece {
  font-size: 28px;
  font-weight: bold;
  user-select: none;
}
.piece-red {
  color: #c00;
}
.piece-black {
  color: #000;
}
.game-status {
  font-size: 24px;
  margin: 10px 0;
}
.new-game-button {
  margin-top: 15px;
  padding: 10px 20px;
  font-size: 18px;
  cursor: pointer;
}
`;

export default function App(): JSX.Element {
  const {
    board,
    activeColor,
    gameOver,
    winner,
    inCheck,
    selectedPos,
    legalMovesForSelected,
    handleCellClick,
    resetGame,
  } = useGameState();

  return (
    <>
      <style>{css}</style>
      <div data-testid="app" className="app">
        <GameStatus
          activeColor={activeColor}
          gameOver={gameOver}
          winner={winner}
          inCheck={inCheck}
        />
        <GameBoard
          board={board}
          selectedPos={selectedPos}
          legalMoves={legalMovesForSelected}
          inCheck={inCheck}
          onCellClick={handleCellClick}
        />
        <NewGameButton onReset={resetGame} />
      </div>
    </>
  );
}