// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';

export interface BoardCellProps {
  piece: Piece | null;
  isSelected: boolean;
  isLegalTarget: boolean;
  isCheck: boolean;
  onClick: () => void;
  row: number;
  col: number;
}

export function getPieceChar(piece: Piece): string {
  if (piece.color === 'red') {
    switch (piece.type) {
      case 'general': return '帥';
      case 'advisor': return '仕';
      case 'elephant': return '相';
      case 'horse': return '傌';
      case 'chariot': return '俥';
      case 'cannon': return '炮';
      case 'soldier': return '兵';
    }
  } else {
    switch (piece.type) {
      case 'general': return '將';
      case 'advisor': return '士';
      case 'elephant': return '象';
      case 'horse': return '馬';
      case 'chariot': return '車';
      case 'cannon': return '砲';
      case 'soldier': return '卒';
    }
  }
}

export const BoardCell: React.FC<BoardCellProps> = ({
  piece,
  isSelected,
  isLegalTarget,
  isCheck,
  onClick,
  row,
  col,
}) => {
  const classNames: string[] = ['cell'];

  if (isSelected) classNames.push('selected');
  if (isLegalTarget) classNames.push('legal-target');
  if (isCheck) classNames.push('in-check');
  if (piece !== null) {
    if (piece.color === 'red') classNames.push('red-piece');
    if (piece.color === 'black') classNames.push('black-piece');
  }

  return (
    <div
      data-testid={`cell-${row}-${col}`}
      className={classNames.join(' ')}
      onClick={onClick}
    >
      {piece !== null && (
        <span data-testid={`piece-${row}-${col}`}>
          {getPieceChar(piece)}
        </span>
      )}
    </div>
  );
};