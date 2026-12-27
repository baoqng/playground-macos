// bloom-deps: react@^18

import React from 'react';
import { Board, Position, Move } from '../types';
import { getPieceSymbol } from './getPieceSymbol';

export interface BoardViewProps {
  board: Board;
  selectedPos: Position | null;
  legalMovesForSelected: Move[];
  redInCheck: boolean;
  blackInCheck: boolean;
  onSquareClick: (pos: Position) => void;
}

export const BoardView: React.FC<BoardViewProps> = ({
  board,
  selectedPos,
  legalMovesForSelected,
  redInCheck,
  blackInCheck,
  onSquareClick,
}) => {
  const cells: React.ReactElement[] = [];

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];

      if (piece === null) {
        cells.push(
          <button
            key={`${row}-${col}`}
            data-row={row}
            data-col={col}
            onClick={() => onSquareClick({ row, col })}
          >
            {''}
          </button>
        );
      } else {
        // Determine background color by priority
        let backgroundColor: string;

        if (
          piece.type === 'general' &&
          ((piece.color === 'red' && redInCheck) ||
            (piece.color === 'black' && blackInCheck))
        ) {
          backgroundColor = '#ff6b6b';
        } else if (
          selectedPos !== null &&
          selectedPos.row === row &&
          selectedPos.col === col
        ) {
          backgroundColor = '#7fc97f';
        } else if (
          legalMovesForSelected.some(
            (move) => move.to.row === row && move.to.col === col
          )
        ) {
          backgroundColor = '#aad4aa';
        } else {
          backgroundColor = '#f0d9b5';
        }

        const textColor = piece.color === 'red' ? '#c00' : '#000';
        const symbol = getPieceSymbol(piece);

        cells.push(
          <button
            key={`${row}-${col}`}
            data-row={row}
            data-col={col}
            onClick={() => onSquareClick({ row, col })}
            style={{
              backgroundColor,
              color: textColor,
              fontSize: '24px',
              border: '1px solid #333',
            }}
          >
            {symbol}
          </button>
        );
      }
    }
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(9, 60px)',
        gridTemplateRows: 'repeat(10, 60px)',
      }}
    >
      {cells}
    </div>
  );
};