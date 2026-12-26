// bloom-deps: react@^18

import React from 'react';
import { Piece, Position, Color, Move } from '../types';
import { pieceToSymbol } from './pieceSymbol';

export interface BoardProps {
  board: (Piece | null)[][];
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  isCheck: boolean;
  activeColor: Color;
  onSquareClick: (pos: Position) => void;
}

export const Board: React.FC<BoardProps> = ({
  board,
  selectedPos,
  legalMovesForSelected,
  isCheck,
  activeColor,
  onSquareClick,
}) => {
  const legalMoveSet = new Set(
    legalMovesForSelected.map((m) => `${m.to.row}-${m.to.col}`)
  );

  const rows = [];
  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      const classNames: string[] = ['cell'];

      if (piece !== null) {
        if (piece.color === 'red') {
          classNames.push('red-piece');
        } else if (piece.color === 'black') {
          classNames.push('black-piece');
        }
      }

      if (selectedPos !== null && r === selectedPos.row && c === selectedPos.col) {
        classNames.push('selected');
      }

      if (legalMoveSet.has(`${r}-${c}`)) {
        classNames.push('legal-move');
      }

      if (
        isCheck &&
        piece !== null &&
        piece.type === 'general' &&
        piece.color === activeColor
      ) {
        classNames.push('in-check');
      }

      rows.push(
        <div
          key={`cell-${r}-${c}`}
          data-testid={`cell-${r}-${c}`}
          className={classNames.join(' ')}
          onClick={() => onSquareClick({ row: r, col: c })}
        >
          {pieceToSymbol(piece)}
        </div>
      );
    }
  }

  return <div data-testid="board">{rows}</div>;
};