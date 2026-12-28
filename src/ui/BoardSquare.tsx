// bloom-deps: react@^18

import React from 'react';
import { Piece, Position } from '../types';
import { getPieceSymbol } from './getPieceSymbol';

export interface BoardSquareProps {
  piece: Piece | null;
  position: Position;
  isSelected: boolean;
  isLegalMove: boolean;
  isCheck: boolean;
  onClick: () => void;
}

export const BoardSquare: React.FC<BoardSquareProps> = ({
  piece,
  position,
  isSelected,
  isLegalMove,
  isCheck,
  onClick,
}) => {
  const classNames = ['board-square'];

  if (isSelected) {
    classNames.push('selected');
  }

  if (isLegalMove) {
    classNames.push('legal-move');
  }

  if (isCheck && piece !== null) {
    classNames.push('in-check');
  }

  const pieceSpanClassNames = ['piece'];
  if (piece !== null) {
    if (piece.color === 'red') {
      pieceSpanClassNames.push('red-piece');
    } else if (piece.color === 'black') {
      pieceSpanClassNames.push('black-piece');
    }
  }

  const handleClick = () => {
    onClick();
  };

  return (
    <div
      className={classNames.join(' ')}
      data-testid={`square-${position.row}-${position.col}`}
      onClick={handleClick}
    >
      {piece !== null && (
        <span className={pieceSpanClassNames.join(' ')}>
          {getPieceSymbol(piece)}
        </span>
      )}
      {piece === null && isLegalMove && (
        <div className="move-dot" />
      )}
    </div>
  );
};