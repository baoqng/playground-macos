// bloom-deps: react@^18

import React from 'react';
import { Board, Position, Move, Color } from '../types';
import { BoardCell } from './BoardCell';

export function BoardGrid(props: {
  board: Board;
  selectedPos: Position | null;
  legalMoves: Move[];
  activeColor: Color;
  isInCheck: boolean;
  onCellClick: (pos: Position) => void;
}): JSX.Element {
  const { board, selectedPos, legalMoves, activeColor, isInCheck, onCellClick } = props;

  const cells: JSX.Element[] = [];

  for (let row = 0; row <= 9; row++) {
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
        isInCheck === true &&
        piece !== null &&
        piece !== undefined &&
        piece.type === 'general' &&
        piece.color === activeColor;

      cells.push(
        <BoardCell
          key={`${row}-${col}`}
          piece={piece}
          isSelected={isSelected}
          isLegalMove={isLegalMove}
          isCheck={isCheck}
          onClick={() => onCellClick({ row, col })}
        />
      );
    }
  }

  return <div className="board-grid">{cells}</div>;
}