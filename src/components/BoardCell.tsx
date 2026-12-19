// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';

const RED_PIECE_CHARS: Record<string, string> = {
  general: '帥',
  advisor: '仕',
  elephant: '相',
  horse: '傌',
  chariot: '俥',
  cannon: '炮',
  soldier: '兵',
};

const BLACK_PIECE_CHARS: Record<string, string> = {
  general: '將',
  advisor: '士',
  elephant: '象',
  horse: '馬',
  chariot: '車',
  cannon: '砲',
  soldier: '卒',
};

export function BoardCell(props: {
  piece: Piece | null;
  isSelected: boolean;
  isLegalMove: boolean;
  isCheck: boolean;
  onClick: () => void;
  row: number;
  col: number;
}): JSX.Element {
  const { piece, isSelected, isLegalMove, isCheck, onClick, row, col } = props;

  const cellClasses = [
    'cell',
    isSelected ? 'selected' : '',
    isLegalMove ? 'legal-move' : '',
    isCheck ? 'in-check' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const getPieceChar = (p: Piece): string => {
    if (p.color === 'red') {
      return RED_PIECE_CHARS[p.type] ?? '';
    } else {
      return BLACK_PIECE_CHARS[p.type] ?? '';
    }
  };

  return (
    <div
      className={cellClasses}
      data-testid={`cell-${row}-${col}`}
      onClick={onClick}
    >
      {piece !== null && (
        <span
          className={`piece ${piece.color === 'red' ? 'red-piece' : 'black-piece'}`}
          data-testid={`piece-${row}-${col}`}
        >
          {getPieceChar(piece)}
        </span>
      )}
    </div>
  );
}