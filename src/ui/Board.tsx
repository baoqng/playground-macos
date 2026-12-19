// bloom-deps: react@^18

import React from 'react';
import { Piece, Position, Move, Color } from '../types';
import { BoardCell } from './BoardCell';

export interface BoardProps {
  board: (Piece | null)[][];
  selectedPos: Position | null;
  legalMoves: Move[];
  isCheck: boolean;
  activeColor: Color;
  onCellClick: (pos: Position) => void;
}

export function Board(props: BoardProps): React.JSX.Element {
  const { board, selectedPos, legalMoves, isCheck, activeColor, onCellClick } = props;

  const cells: React.JSX.Element[] = [];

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

      const isCheckHighlight =
        isCheck === true &&
        piece !== null &&
        piece.type === 'general' &&
        piece.color === activeColor;

      cells.push(
        <BoardCell
          key={`${row}-${col}`}
          piece={piece}
          position={{ row, col }}
          isSelected={isSelected}
          isLegalTarget={isLegalTarget}
          isCheckHighlight={isCheckHighlight}
          onClick={() => onCellClick({ row, col })}
        />
      );
    }
  }

  return <div className="board">{cells}</div>;
}