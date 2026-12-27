// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';
import { getPieceSymbol } from './getPieceSymbol';

export interface BoardCellProps {
  row: number;
  col: number;
  piece: Piece | null;
  isSelected: boolean;
  isLegalTarget: boolean;
  isCheckIndicator: boolean;
  onClick: () => void;
}

export const BoardCell: React.FC<BoardCellProps> = ({
  row,
  col,
  piece,
  isSelected,
  isLegalTarget,
  isCheckIndicator,
  onClick,
}) => {
  const classNames = [
    'board-cell',
    isSelected ? 'selected' : '',
    isLegalTarget ? 'legal-target' : '',
    isCheckIndicator ? 'in-check' : '',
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
          data-testid="piece"
          style={{ color: piece.color === 'red' ? '#cc0000' : '#000000' }}
        >
          {getPieceSymbol(piece)}
        </span>
      )}
    </div>
  );
};