// bloom-deps: react@^18

import React from 'react';
import { Board, Position, Move, Color } from '../types';
import { BoardCell } from './BoardCell';


export interface GameBoardProps {
  board: Board;
  selectedPos: Position | null;
  legalMoves: Move[];
  isCheck: boolean;
  activeColor: Color;
  onCellClick: (row: number, col: number) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  selectedPos,
  legalMoves,
  isCheck,
  activeColor,
  onCellClick,
}) => {
  const rows = Array.from({ length: 10 }, (_, row) => row);
  const cols = Array.from({ length: 9 }, (_, col) => col);

  return (
    <div className="board" data-testid="board">
      {rows.map((row) => (
        <div key={row} className="board-row">
          {cols.map((col) => {
            const piece = board[row][col];
            const isSelected =
              selectedPos !== null &&
              selectedPos.row === row &&
              selectedPos.col === col;
            const isLegalMove = legalMoves.some(
              (m) => m.to.row === row && m.to.col === col
            );
            const isCellCheck =
              piece !== null &&
              piece.type === 'general' &&
              piece.color === activeColor &&
              isCheck === true;
            return (
              <BoardCell
                key={`${row}-${col}`}
                row={row}
                col={col}
                piece={piece}
                isSelected={isSelected}
                isLegalMove={isLegalMove}
                isCheck={isCellCheck}
                onClick={() => onCellClick(row, col)}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};