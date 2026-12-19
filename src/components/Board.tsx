// bloom-deps: react@^18

import React from 'react';
import { Board as BoardType, Position } from '../types';
import { BoardCell } from './BoardCell';

export interface BoardProps {
  board: BoardType;
  selectedPos: Position | null;
  legalTargets: Position[];
  checkedGeneralPos: Position | null;
  onCellClick: (pos: Position) => void;
}

export const Board: React.FC<BoardProps> = ({ board, selectedPos, legalTargets, checkedGeneralPos, onCellClick }) => {
  return (
    <div className="board-container" data-testid="board">
      {Array.from({ length: 10 }, (_, r) => (
        <div key={`row-${r}`} className="board-row">
          {Array.from({ length: 9 }, (_, c) => (
            <BoardCell
              key={`${r}-${c}`}
              piece={board[r][c]}
              isSelected={selectedPos !== null && selectedPos.row === r && selectedPos.col === c}
              isLegalTarget={legalTargets.some(p => p.row === r && p.col === c)}
              isCheckHighlight={checkedGeneralPos !== null && checkedGeneralPos.row === r && checkedGeneralPos.col === c}
              onClick={() => onCellClick({ row: r, col: c })}
              row={r}
              col={c}
            />
          ))}
        </div>
      ))}
    </div>
  );
};