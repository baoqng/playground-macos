// bloom-deps: react@^18

import React from 'react';
import { Position, Piece } from '../types';
import { pieceToSymbol } from './pieceSymbol';

export interface BoardCellProps {
  pos: Position;
  piece: Piece | null;
  isSelected: boolean;
  isLegalMove: boolean;
  isInCheck: boolean;
  onClick: () => void;
}

export const BoardCell: React.FC<BoardCellProps> = ({
  pos,
  piece,
  isSelected,
  isLegalMove,
  isInCheck,
  onClick,
}) => {
  const classNames: string[] = ['board-cell'];
  if (isSelected) classNames.push('selected');
  if (isLegalMove) classNames.push('legal-move');
  if (isInCheck) classNames.push('in-check');

  let backgroundColor: string | undefined;
  if (isSelected) {
    backgroundColor = '#ffeb3b';
  } else if (isLegalMove) {
    backgroundColor = '#81c784';
  } else if (isInCheck) {
    backgroundColor = '#ef5350';
  }

  const cellStyle: React.CSSProperties = {
    width: 50,
    height: 50,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid #333',
    cursor: 'pointer',
    position: 'relative',
    fontSize: 24,
    fontWeight: 'bold',
    boxSizing: 'border-box',
    ...(backgroundColor ? { backgroundColor } : {}),
  };

  const pieceColor = piece
    ? piece.color === 'red'
      ? '#cc0000'
      : '#000000'
    : undefined;

  return (
    <div
      data-testid={`cell-${pos.row}-${pos.col}`}
      className={classNames.join(' ')}
      style={cellStyle}
      onClick={onClick}
    >
      {piece !== null && (
        <span
          data-testid={`piece-${pos.row}-${pos.col}`}
          style={{ color: pieceColor }}
        >
          {pieceToSymbol(piece)}
        </span>
      )}
    </div>
  );
};