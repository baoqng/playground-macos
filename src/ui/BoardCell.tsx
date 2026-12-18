// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';
import { pieceToSymbol } from './pieceSymbol';

export interface BoardCellProps {
  piece: Piece | null;
  isSelected: boolean;
  isLegalTarget: boolean;
  isInCheck: boolean;
  onClick: () => void;
  row: number;
  col: number;
}

export const BoardCell: React.FC<BoardCellProps> = ({
  piece,
  isSelected,
  isLegalTarget,
  isInCheck,
  onClick,
  row,
  col,
}) => {
  const classNames = [
    'cell',
    isSelected ? 'selected' : '',
    isLegalTarget ? 'legal-target' : '',
    isInCheck ? 'in-check' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      data-testid={`cell-${row}-${col}`}
      className={classNames}
      onClick={onClick}
    >
      {piece !== null && (
        <span
          className={[
            'piece',
            piece.color === 'red' ? 'red-piece' : '',
            piece.color === 'black' ? 'black-piece' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {pieceToSymbol(piece)}
        </span>
      )}
    </div>
  );
};