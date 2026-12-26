// bloom-deps: react@^18

import React from 'react';
import { Board, Position, Move } from '../types';
import { BoardCell } from './BoardCell';

export interface GameBoardProps {
  board: Board;
  selectedPos: Position | null;
  legalMoves: Move[];
  checkPos: Position | null;
  onCellClick: (pos: Position) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  selectedPos,
  legalMoves,
  checkPos,
  onCellClick,
}) => {
  const cells: React.ReactElement[] = [];

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      const isSelected =
        selectedPos !== null &&
        selectedPos.row === row &&
        selectedPos.col === col;
      const isLegalTarget = legalMoves.some(
        (m) => m.to.row === row && m.to.col === col
      );
      const isCheck =
        checkPos !== null &&
        checkPos.row === row &&
        checkPos.col === col;
      const handleClick = () => onCellClick({ row, col });

      cells.push(
        <BoardCell
          key={`${row}-${col}`}
          piece={piece}
          row={row}
          col={col}
          isSelected={isSelected}
          isLegalTarget={isLegalTarget}
          isCheck={isCheck}
          onClick={handleClick}
        />
      );
    }
  }

  return (
    <div data-testid="game-board" className="game-board">
      {cells}
    </div>
  );
};