// bloom-deps: react@^18
import React from 'react';
import { Board, Position, Move, Color } from '../types';
import { BoardCell } from './BoardCell';

export interface GameBoardProps {
  board: Board;
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  isCheck: boolean;
  activeColor: Color;
  onCellClick: (row: number, col: number) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  selectedPos,
  legalMovesForSelected,
  isCheck,
  activeColor,
  onCellClick,
}) => {
  return (
    <div data-testid="game-board" className="game-board">
      {Array.from({ length: 10 }, (_, row) => (
        <div key={row} className="board-row">
          {Array.from({ length: 9 }, (_, col) => {
            const piece = board[row][col];
            const isSelected =
              selectedPos !== null &&
              selectedPos.row === row &&
              selectedPos.col === col;
            const isLegalMove = legalMovesForSelected.some(
              (m) => m.to.row === row && m.to.col === col
            );
            const isCheckHighlight =
              isCheck &&
              piece !== null &&
              piece.type === 'general' &&
              piece.color === activeColor;
            return (
              <BoardCell
                key={`${row}-${col}`}
                piece={piece}
                row={row}
                col={col}
                isSelected={isSelected}
                isLegalMove={isLegalMove}
                isCheckHighlight={isCheckHighlight}
                onClick={() => onCellClick(row, col)}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};