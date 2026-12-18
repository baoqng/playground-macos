// bloom-deps: react@^18
import React from 'react';
import { Piece } from '../types';
import { pieceToSymbol } from './pieceToSymbol';

export interface BoardSquareProps {
  piece: Piece | null;
  isSelected: boolean;
  isLegalMove: boolean;
  isCheck: boolean;
  onClick: () => void;
  row: number;
  col: number;
}

export const BoardSquare: React.FC<BoardSquareProps> = ({
  piece,
  isSelected,
  isLegalMove,
  isCheck,
  onClick,
  row,
  col,
}) => {
  const classNames: string[] = ['square'];

  if (piece !== null && piece.color === 'red') {
    classNames.push('red-piece');
  }

  if (piece !== null && piece.color === 'black') {
    classNames.push('black-piece');
  }

  if (isSelected) {
    classNames.push('selected');
  }

  if (isLegalMove) {
    classNames.push('legal-move');
  }

  if (isCheck) {
    classNames.push('in-check');
  }

  return (
    <div
      className={classNames.join(' ')}
      data-testid={`square-${row}-${col}`}
      onClick={onClick}
    >
      {piece !== null ? pieceToSymbol(piece) : ''}
    </div>
  );
};