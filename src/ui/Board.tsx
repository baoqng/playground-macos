// bloom-deps: react@^18

import React from 'react';
import { Piece, Position } from '../types';
import { BoardCell } from './BoardCell';

export interface BoardProps {
  board: (Piece | null)[][];
  selectedPos: Position | null;
  legalMoveTargets: Position[];
  redInCheck: boolean;
  blackInCheck: boolean;
  onCellClick: (pos: Position) => void;
}

export const Board: React.FC<BoardProps> = ({
  board,
  selectedPos,
  legalMoveTargets,
  redInCheck,
  blackInCheck,
  onCellClick,
}) => {
  return (
    <div className="board" data-testid="board">
      {Array.from({ length: 10 }, (_, r) => (
        <div key={r} className="board-row">
          {Array.from({ length: 9 }, (_, c) => {
            const piece = board[r][c];
            const isSelected =
              selectedPos !== null &&
              selectedPos.row === r &&
              selectedPos.col === c;
            const isLegalTarget = legalMoveTargets.some(
              (t) => t.row === r && t.col === c
            );
            const isInCheck =
              piece?.type === 'general' &&
              ((piece?.color === 'red' && redInCheck) ||
                (piece?.color === 'black' && blackInCheck));
            return (
              <BoardCell
                key={`${r}-${c}`}
                piece={piece}
                row={r}
                col={c}
                isSelected={isSelected}
                isLegalTarget={isLegalTarget}
                isInCheck={isInCheck}
                onClick={() => onCellClick({ row: r, col: c })}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};