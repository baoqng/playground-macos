// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';
import { getPieceSymbol } from './getPieceSymbol';

export interface BoardCellProps {
  piece: Piece | null;
  isSelected: boolean;
  isValidMove: boolean;
  isInCheck: boolean;
  onClick: () => void;
  row: number;
  col: number;
  color: 'red' | 'black' | null;
}

export const BoardCell: React.FC<BoardCellProps> = ({
  piece,
  isSelected,
  isValidMove,
  isInCheck,
  onClick,
  row,
  col,
  color,
}) => {
  const classNames: string[] = ['cell'];

  if (isSelected) {
    classNames.push('selected');
  }

  if (isValidMove) {
    classNames.push('valid-move');
  }

  if (isInCheck) {
    classNames.push('in-check');
  }

  if (piece !== null) {
    classNames.push('piece');
    if (piece.color === 'red') {
      classNames.push('red-piece');
    } else if (piece.color === 'black') {
      classNames.push('black-piece');
    }
  }

  return (
    <div
      className={classNames.join(' ')}
      onClick={onClick}
      data-row={String(row)}
      data-col={String(col)}
    >
      {piece !== null ? getPieceSymbol(piece) : null}
    </div>
  );
};