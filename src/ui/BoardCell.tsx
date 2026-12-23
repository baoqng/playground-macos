// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';
import { getPieceSymbol } from './getPieceSymbol';

export interface BoardCellProps {
  piece: Piece | null;
  isSelected: boolean;
  isLegalMove: boolean;
  isCheck: boolean;
  onClick: () => void;
  row: number;
  col: number;
}

export const BoardCell: React.FC<BoardCellProps> = ({
  piece,
  isSelected,
  isLegalMove,
  isCheck,
  onClick,
  row,
  col,
}) => {
  const classNames = [
    'cell',
    isSelected ? 'selected' : '',
    isLegalMove ? 'legal-move' : '',
    isCheck ? 'in-check' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classNames}
      onClick={onClick}
      data-testid={`cell-${row}-${col}`}
    >
      {piece !== null && (
        <span
          className={`piece ${piece.color === 'red' ? 'red-piece' : 'black-piece'}`}
        >
          {getPieceSymbol(piece)}
        </span>
      )}
    </div>
  );
};