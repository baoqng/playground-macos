// bloom-deps: react@^18

import React from 'react';
import { Board, Position, Move, Color } from '../types';
import { BoardCell } from './BoardCell';

export function GameBoard(props: {
  board: Board;
  selectedPos: Position | null;
  legalMoves: Move[];
  inCheck: Color | null;
  onCellClick: (pos: Position) => void;
}): JSX.Element {
  const { board, selectedPos, legalMoves, inCheck, onCellClick } = props;

  const rows: JSX.Element[] = [];

  for (let row = 0; row <= 9; row++) {
    const cells: JSX.Element[] = [];

    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];

      const isSelected =
        selectedPos !== null &&
        selectedPos.row === row &&
        selectedPos.col === col;

      const isLegalMove = legalMoves.some(
        (m) => m.to.row === row && m.to.col === col
      );

      const isCheck =
        inCheck !== null &&
        piece !== null &&
        piece.type === 'general' &&
        piece.color === inCheck;

      const handleClick = () => {
        onCellClick({ row, col });
      };

      cells.push(
        <BoardCell
          key={`${row}-${col}`}
          piece={piece}
          isSelected={isSelected}
          isLegalMove={isLegalMove}
          isCheck={isCheck}
          onClick={handleClick}
          row={row}
          col={col}
        />
      );
    }

    rows.push(
      <div key={row} className="board-row">
        {cells}
      </div>
    );
  }

  return (
    <div className="board" data-testid="board">
      {rows}
    </div>
  );
}