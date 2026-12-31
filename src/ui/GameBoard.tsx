// bloom-deps: react@^18

import React from 'react';
import { Board, Position, Move } from '../types';
import { BoardCell } from './BoardCell';

export interface GameBoardProps {
  board: Board;
  selectedPos: Position | null;
  legalMoves: Move[];
  checkedGeneralPos: Position | null;
  onCellClick: (pos: Position) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  selectedPos,
  legalMoves,
  checkedGeneralPos,
  onCellClick,
}) => {
  const cells: React.ReactElement[] = [];

  for (let R = 0; R <= 9; R++) {
    for (let C = 0; C <= 8; C++) {
      const piece = board[R][C];
      const isSelected =
        selectedPos !== null &&
        selectedPos.row === R &&
        selectedPos.col === C;
      const isLegalMove = legalMoves.some(
        (m) => m.to.row === R && m.to.col === C
      );
      const isChecked =
        checkedGeneralPos !== null &&
        checkedGeneralPos.row === R &&
        checkedGeneralPos.col === C;
      const handleClick = () => onCellClick({ row: R, col: C });

      cells.push(
        <BoardCell
          key={`${R}-${C}`}
          piece={piece}
          isSelected={isSelected}
          isLegalMove={isLegalMove}
          isChecked={isChecked}
          onClick={handleClick}
          row={R}
          col={C}
        />
      );
    }
  }

  return (
    <div
      className="game-board"
      data-testid="game-board"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)' }}
    >
      {cells}
    </div>
  );
};