// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';
import { pieceToSymbol } from './pieceSymbol';

export interface BoardCellProps {
  row: number;
  col: number;
  piece: Piece | null;
  isSelected: boolean;
  isLegalMoveTarget: boolean;
  isCheckHighlight: boolean;
  onClick: () => void;
}

export function BoardCell(props: BoardCellProps): JSX.Element {
  const { row, col, piece, isSelected, isLegalMoveTarget, isCheckHighlight, onClick } = props;

  const classNames: string[] = ['cell'];

  if (isSelected) classNames.push('selected');
  if (isLegalMoveTarget) classNames.push('legal-move');
  if (isCheckHighlight) classNames.push('in-check');
  if (piece !== null && piece.color === 'red') classNames.push('red-piece');
  if (piece !== null && piece.color === 'black') classNames.push('black-piece');

  const symbol = pieceToSymbol(piece);

  return (
    <div
      data-testid={`cell-${row}-${col}`}
      className={classNames.join(' ')}
      onClick={onClick}
    >
      {symbol}
    </div>
  );
}