// bloom-deps: react@^18

import React from 'react';
import { BoardType, Position, Move, Color } from '../types';
import { BoardCell } from './BoardCell';

export interface BoardProps {
  board: BoardType;
  selectedPos: Position | null;
  legalMoves: Move[];
  inCheck: Color | null;
  onCellClick: (pos: Position) => void;
}

export const Board: React.FC<BoardProps> = ({ board, selectedPos, legalMoves, inCheck, onCellClick }) => {
  const topRows = [0, 1, 2, 3, 4];
  const bottomRows = [5, 6, 7, 8, 9];
  const cols = [0, 1, 2, 3, 4, 5, 6, 7, 8];

  const renderCells = (rows: number[]) => {
    return rows.flatMap((r) =>
      cols.map((c) => {
        const piece = board[r][c];
        const isSelected = selectedPos !== null && selectedPos.row === r && selectedPos.col === c;
        const isLegalMove = legalMoves.some((m) => m.to.row === r && m.to.col === c);
        const isInCheck = inCheck !== null && piece !== null && piece.type === 'general' && piece.color === inCheck;
        const handleClick = () => onCellClick({ row: r, col: c });

        return (
          <BoardCell
            key={`cell-${r}-${c}`}
            pos={{ row: r, col: c }}
            piece={piece}
            isSelected={isSelected}
            isLegalMove={isLegalMove}
            isInCheck={isInCheck}
            onClick={handleClick}
          />
        );
      })
    );
  };

  return (
    <div
      data-testid="board"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(9, 50px)',
        gridTemplateRows: 'repeat(10, 50px)',
        position: 'relative',
      }}
    >
      {renderCells(topRows)}
      <div
        data-testid="river"
        style={{
          gridColumn: '1 / -1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px',
          background: '#f5deb3',
          height: '30px',
          width: '100%',
        }}
      >
        楚河          漢界
      </div>
      {renderCells(bottomRows)}
    </div>
  );
};