// bloom-deps: react@^18
import React from 'react';
import { Piece } from '../types';
import { pieceToSymbol } from './pieceToSymbol';

export interface BoardCellProps {
  piece: Piece | null;
  row: number;
  col: number;
  isSelected: boolean;
  isLegalMove: boolean;
  isCheckHighlight: boolean;
  onClick: () => void;
}

export const BoardCell: React.FC<BoardCellProps> = ({
  piece,
  row,
  col,
  isSelected,
  isLegalMove,
  isCheckHighlight,
  onClick,
}) => {
  const classNames = ['cell'];

  if (piece !== null) {
    if (piece.color === 'red') {
      classNames.push('red-piece');
    } else if (piece.color === 'black') {
      classNames.push('black-piece');
    }
  }

  if (isSelected) {
    classNames.push('selected');
  }

  if (isLegalMove) {
    classNames.push('legal-move');
  }

  if (isCheckHighlight) {
    classNames.push('in-check');
  }

  return (
    <div
      data-testid={`cell-${row}-${col}`}
      className={classNames.join(' ')}
      onClick={onClick}
    >
      {piece !== null ? pieceToSymbol(piece) : null}
    </div>
  );
};

export default BoardCell;