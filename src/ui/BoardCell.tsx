// bloom-deps: react@^18
import React from 'react';
import { Piece } from '../types';
import { pieceToSymbol } from './pieceSymbol';

export function BoardCell(props: {
  piece: Piece | null;
  isSelected: boolean;
  isLegalMove: boolean;
  isCheck: boolean;
  onClick: () => void;
  row: number;
  col: number;
}): JSX.Element {
  const classNames: string[] = [];

  if (props.isSelected) classNames.push('selected');
  if (props.isLegalMove) classNames.push('legal-move');
  if (props.isCheck) classNames.push('in-check');
  if (props.piece !== null && props.piece.color === 'red') classNames.push('red-piece');
  if (props.piece !== null && props.piece.color === 'black') classNames.push('black-piece');

  const className = classNames.join(' ');

  return (
    <div
      data-testid={`cell-${props.row}-${props.col}`}
      className={className}
      onClick={props.onClick}
    >
      {props.piece !== null ? (
        <span data-testid="piece-symbol">{pieceToSymbol(props.piece)}</span>
      ) : props.isLegalMove ? (
        <span className="move-dot" />
      ) : null}
    </div>
  );
}