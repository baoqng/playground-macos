// bloom-deps: react@^18

import React from 'react';
import { Board, Position, Move } from '../types';
import { BoardCell } from './BoardCell';

export interface BoardGridProps {
  board: Board;
  selectedPos: Position | null;
  legalMoves: Move[];
  checkPos: Position | null;
  onCellClick: (pos: Position) => void;
}

export const BoardGrid: React.FC<BoardGridProps> = ({
  board,
  selectedPos,
  legalMoves,
  checkPos,
  onCellClick,
}) => {
  return (
    <div className="board-grid" data-testid="board-grid">
      {Array.from({ length: 10 }, (_, r) => (
        <div key={r} className="board-row">
          {Array.from({ length: 9 }, (_, c) => (
            <BoardCell
              key={`${r}-${c}`}
              piece={board[r][c]}
              row={r}
              col={c}
              isSelected={selectedPos !== null && selectedPos.row === r && selectedPos.col === c}
              isLegalTarget={legalMoves.some(m => m.to.row === r && m.to.col === c)}
              isCheck={checkPos !== null && checkPos.row === r && checkPos.col === c}
              onClick={() => onCellClick({ row: r, col: c })}
            />
          ))}
        </div>
      ))}
    </div>
  );
};