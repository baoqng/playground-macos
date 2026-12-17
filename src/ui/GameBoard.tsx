// bloom-deps: react@^18

import React from 'react';
import { BoardGrid, Position } from '../types';
import { BoardCell } from './BoardCell';

export interface GameBoardProps {
  board: BoardGrid;
  selectedPos: Position | null;
  legalMoveTargets: Position[];
  generalInCheckPos: Position | null;
  onCellClick: (pos: Position) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  selectedPos,
  legalMoveTargets,
  generalInCheckPos,
  onCellClick,
}) => {
  return (
    <div className="board">
      {board.map((row, r) => (
        <div key={r} className="board-row">
          {row.map((piece, c) => {
            const isSelected =
              selectedPos !== null &&
              selectedPos.row === r &&
              selectedPos.col === c;

            const isValidMove = legalMoveTargets.some(
              (t) => t.row === r && t.col === c
            );

            const isInCheck =
              generalInCheckPos !== null &&
              generalInCheckPos.row === r &&
              generalInCheckPos.col === c;

            const color = piece?.color ?? null;

            return (
              <BoardCell
                key={c}
                piece={piece}
                isSelected={isSelected}
                isValidMove={isValidMove}
                isInCheck={isInCheck}
                onClick={() => onCellClick({ row: r, col: c })}
                row={r}
                col={c}
                color={color}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};