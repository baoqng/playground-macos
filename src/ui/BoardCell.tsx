// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';
import { pieceToSymbol } from './pieceSymbol';

export interface BoardCellProps {
  piece: Piece | null;
  isSelected: boolean;
  isLegalTarget: boolean;
  isCheck: boolean;
  onClick: () => void;
  row: number;
  col: number;
}

export const BoardCell: React.FC<BoardCellProps> = ({
  piece,
  isSelected,
  isLegalTarget,
  isCheck,
  onClick,
  row,
  col,
}) => {
  const classNames = [
    'board-cell',
    isSelected ? 'selected' : '',
    isLegalTarget ? 'legal-target' : '',
    isCheck ? 'in-check' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classNames}
      data-testid={`cell-${row}-${col}`}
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
          data-testid="piece"
        >
          {pieceToSymbol(piece)}
        </span>
      )}
    </div>
  );
};