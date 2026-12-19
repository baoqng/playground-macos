// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';
import { getPieceSymbol } from '../getPieceSymbol';

export interface BoardCellProps {
  piece: Piece | null;
  isSelected: boolean;
  isLegalTarget: boolean;
  isCheckHighlight: boolean;
  onClick: () => void;
  row: number;
  col: number;
}

export const BoardCell: React.FC<BoardCellProps> = ({
  piece,
  isSelected,
  isLegalTarget,
  isCheckHighlight,
  onClick,
  row,
  col,
}) => {
  const classNames: string[] = ['board-cell'];

  if (isSelected) {
    classNames.push('selected');
  }

  if (isLegalTarget) {
    classNames.push('legal-target');
  }

  if (isCheckHighlight) {
    classNames.push('check-highlight');
  }

  if (piece !== null) {
    if (piece.color === 'red') {
      classNames.push('red-piece');
    } else if (piece.color === 'black') {
      classNames.push('black-piece');
    }
  }

  const symbol = getPieceSymbol(piece);

  const handleClick = () => {
    onClick();
  };

  return (
    <div
      className={classNames.join(' ')}
      data-testid={`cell-${row}-${col}`}
      onClick={handleClick}
    >
      {symbol}
    </div>
  );
};