// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';
import { getPieceSymbol } from './getPieceSymbol';

export interface BoardCellProps {
  piece: Piece | null;
  isSelected: boolean;
  isLegalMove: boolean;
  isCheck: boolean;
  onClick: () => void;
  row: number;
  col: number;
}

export default function BoardCell(props: BoardCellProps): JSX.Element {
  const { piece, isSelected, isLegalMove, isCheck, onClick } = props;

  const classNames = ['board-cell'];
  if (isSelected) classNames.push('selected');
  if (isLegalMove) classNames.push('legal-move');
  if (isCheck) classNames.push('in-check');

  let inner: React.ReactNode = null;

  if (piece !== null) {
    const pieceColorClass = piece.color === 'red' ? 'piece-red' : 'piece-black';
    inner = (
      <span className={`piece ${pieceColorClass}`}>
        {getPieceSymbol(piece)}
      </span>
    );
  } else if (isLegalMove) {
    inner = <span className="move-dot" />;
  }

  return (
    <div className={classNames.join(' ')} onClick={onClick}>
      {inner}
    </div>
  );
}