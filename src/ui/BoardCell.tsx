// bloom-deps: react@^18
import React from 'react';
import { Piece } from '../types';
import { pieceToSymbol } from './pieceSymbol';

export interface BoardCellProps {
  piece: Piece | null;
  isSelected: boolean;
  isLegalMove: boolean;
  isChecked: boolean;
  onClick: () => void;
  row: number;
  col: number;
}

export const BoardCell: React.FC<BoardCellProps> = ({
  piece,
  isSelected,
  isLegalMove,
  isChecked,
  onClick,
  row,
  col,
}) => {
  const classNames = ['board-cell'];
  if (isSelected) classNames.push('selected');
  if (isLegalMove) classNames.push('legal-move');
  if (isChecked) classNames.push('checked');

  const handleClick = React.useCallback(() => {
    onClick();
  }, [onClick]);

  return (
    <div
      className={classNames.join(' ')}
      data-testid={`cell-${row}-${col}`}
      onClick={handleClick}
    >
      {piece !== null && (
        <span className={`piece ${piece.color === 'red' ? 'red-piece' : 'black-piece'}`}>
          {pieceToSymbol(piece)}
        </span>
      )}
    </div>
  );
};