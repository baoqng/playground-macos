// bloom-deps: react@^18

import React from 'react';
import { Board as BoardType, Position, Move, Color } from '../types';
import { BoardSquare } from './BoardSquare';

export interface BoardProps {
  board: BoardType;
  selectedPos: Position | null;
  legalMoves: Move[];
  isCheck: boolean;
  activeColor: Color;
  checkColor: Color | null;
  onSquareClick: (pos: Position) => void;
}

export const Board: React.FC<BoardProps> = ({
  board,
  selectedPos,
  legalMoves,
  isCheck,
  activeColor,
  onSquareClick,
}) => {
  const squares: React.ReactElement[] = [];

  for (let displayRow = 0; displayRow <= 9; displayRow++) {
    const row = 9 - displayRow;
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      const isSelected =
        selectedPos !== null &&
        selectedPos.row === row &&
        selectedPos.col === col;
      const isLegalMove = legalMoves.some(
        (m) => m.to.row === row && m.to.col === col
      );
      const isCheckSquare =
        isCheck &&
        piece !== null &&
        piece.type === 'general' &&
        piece.color === activeColor;

      squares.push(
        <BoardSquare
          key={`${row}-${col}`}
          piece={piece}
          row={row}
          col={col}
          isSelected={isSelected}
          isLegalMove={isLegalMove}
          isCheck={isCheckSquare}
          onClick={() => onSquareClick({ row, col })}
        />
      );
    }
  }

  return (
    <div
      data-testid="board"
      className="board"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)' }}
    >
      {squares}
    </div>
  );
};