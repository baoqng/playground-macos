// bloom-deps: react@^18

import React from 'react';
import { Piece, Position } from '../types';
import { getPieceSymbol } from './getPieceSymbol';

export interface BoardCellProps {
  piece: Piece | null;
  position: Position;
  isSelected: boolean;
  isLegalTarget: boolean;
  isCheckHighlight: boolean;
  onClick: () => void;
}

export function BoardCell(props: BoardCellProps): React.JSX.Element {
  const { piece, isSelected, isLegalTarget, isCheckHighlight, onClick } = props;

  const classNames = ['board-cell'];
  if (isSelected) classNames.push('selected');
  if (isLegalTarget) classNames.push('legal-target');
  if (isCheckHighlight) classNames.push('check-highlight');

  const handleClick = () => {
    onClick();
  };

  return (
    <div className={classNames.join(' ')} onClick={handleClick}>
      {piece !== null && (
        <span className={`piece ${piece.color}`}>
          {getPieceSymbol(piece)}
        </span>
      )}
    </div>
  );
}