// bloom-deps: react@^18
import React from 'react';
import { Board, Position } from '../types';
import { BoardCell } from './BoardCell';

export interface BoardGridProps {
  board: Board;
  selectedPos: Position | null;
  legalTargets: Position[];
  checkPos: Position | null;
  onCellClick: (pos: Position) => void;
}

export const BoardGrid: React.FC<BoardGridProps> = ({
  board,
  selectedPos,
  legalTargets,
  checkPos,
  onCellClick,
}) => {
  return (
    <div className="board-grid">
      {Array.from({ length: 10 }, (_, row) => (
        <div key={row} className="board-row">
          {Array.from({ length: 9 }, (_, col) => (
            <BoardCell
              key={`${row}-${col}`}
              piece={board[row][col]}
              isSelected={selectedPos !== null && selectedPos.row === row && selectedPos.col === col}
              isLegalTarget={legalTargets.some(p => p.row === row && p.col === col)}
              isCheckHighlight={checkPos !== null && checkPos.row === row && checkPos.col === col}
              onClick={() => onCellClick({ row, col })}
            />
          ))}
        </div>
      ))}
    </div>
  );
};