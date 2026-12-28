// bloom-deps: react@^18

import React from 'react';
import { Board, Position, Move, Color } from '../types';
import { BoardSquare } from './BoardSquare';

export interface GameBoardProps {
  board: Board;
  selectedPos: Position | null;
  legalMoves: Move[];
  isCheck: boolean;
  activeColor: Color;
  generalPositions: { red: Position | null; black: Position | null };
  onSquareClick: (pos: Position) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  selectedPos,
  legalMoves,
  isCheck,
  activeColor,
  generalPositions,
  onSquareClick,
}) => {
  return (
    <div className="game-board">
      {Array.from({ length: 10 }, (_, row) => (
        <div key={row} className="board-row">
          {Array.from({ length: 9 }, (_, col) => {
            const piece = board[row][col];
            const isSelected =
              selectedPos !== null &&
              selectedPos.row === row &&
              selectedPos.col === col;
            const isLegalMove = legalMoves.some(
              (m) => m.to.row === row && m.to.col === col
            );
            const isCheckSquare =
              isCheck === true &&
              generalPositions[activeColor] !== null &&
              row === generalPositions[activeColor]!.row &&
              col === generalPositions[activeColor]!.col;
            return (
              <BoardSquare
                key={`${row}-${col}`}
                piece={piece}
                position={{ row, col }}
                isSelected={isSelected}
                isLegalMove={isLegalMove}
                isCheck={isCheckSquare}
                onClick={() => onSquareClick({ row, col })}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};