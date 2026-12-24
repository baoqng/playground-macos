// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';
import { getPieceChar } from './getPieceChar';

export interface BoardCellProps {
  piece: Piece | null;
  isSelected: boolean;
  isLegalTarget: boolean;
  isCheckHighlight: boolean;
  onClick: () => void;
}

export const BoardCell: React.FC<BoardCellProps> = ({
  piece,
  isSelected,
  isLegalTarget,
  isCheckHighlight,
  onClick,
}) => {
  const classNames = [
    'board-cell',
    isSelected ? 'selected' : '',
    isLegalTarget ? 'legal-target' : '',
    isCheckHighlight ? 'check-highlight' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classNames} onClick={onClick}>
      {piece !== null && (
        <span
          className={[
            'piece',
            piece.color === 'red' ? 'piece-red' : 'piece-black',
          ].join(' ')}
        >
          {getPieceChar(piece)}
        </span>
      )}
    </div>
  );
};