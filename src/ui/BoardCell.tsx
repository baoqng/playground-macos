// bloom-deps: react@^18
import React from 'react';
import { Piece } from '../types';
import { getPieceSymbol } from './getPieceSymbol';

export function BoardCell(props: {
  piece: Piece | null;
  isSelected: boolean;
  isLegalMove: boolean;
  isCheck: boolean;
  onClick: () => void;
}): JSX.Element {
  const { piece, isSelected, isLegalMove, isCheck, onClick } = props;

  const classNames = ['board-cell'];

  if (isSelected) classNames.push('selected');
  if (isLegalMove) classNames.push('legal-move');
  if (isCheck) classNames.push('in-check');
  if (piece !== null && piece.color === 'red') classNames.push('red-piece');
  if (piece !== null && piece.color === 'black') classNames.push('black-piece');

  const className = classNames.join(' ');

  let content: React.ReactNode = null;
  if (piece !== null) {
    content = getPieceSymbol(piece);
  } else if (isLegalMove) {
    content = <span className="legal-move-dot" />;
  }

  return (
    <div className={className} onClick={onClick}>
      {content}
    </div>
  );
}