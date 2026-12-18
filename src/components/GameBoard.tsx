// bloom-deps: react@^18

import React from 'react';
import { Board, Position, Move, Color, findGeneral } from '../types';
import { BoardCell } from './BoardCell';

export interface GameBoardProps {
  board: Board;
  selectedPos: Position | null;
  legalMoves: Move[];
  inCheck: Color | null;
  onCellClick: (pos: Position) => void;
}

export function GameBoard(props: GameBoardProps): JSX.Element {
  const { board, selectedPos, legalMoves, inCheck, onCellClick } = props;

  const generalPos: Position | null = inCheck !== null ? findGeneral(board, inCheck) : null;

  const cells: JSX.Element[] = [];

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];

      const isSelected =
        selectedPos !== null &&
        selectedPos.row === row &&
        selectedPos.col === col;

      const isLegalTarget = legalMoves.some(
        (m: Move) => m.to.row === row && m.to.col === col
      );

      const isCheckHighlight =
        inCheck !== null &&
        generalPos !== null &&
        generalPos.row === row &&
        generalPos.col === col;

      cells.push(
        <BoardCell
          key={`${row}-${col}`}
          piece={piece}
          isSelected={isSelected}
          isLegalTarget={isLegalTarget}
          isCheckHighlight={isCheckHighlight}
          onClick={() => onCellClick({ row, col })}
          row={row}
          col={col}
        />
      );
    }
  }

  return (
    <div
      data-testid="board"
      className="board"
      style={{ gridTemplateColumns: 'repeat(9, 1fr)' }}
    >
      {cells}
    </div>
  );
}