// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';

export interface BoardCellProps {
  piece: Piece | null;
  isSelected: boolean;
  isLegalTarget: boolean;
  isCheckHighlight: boolean;
  onClick: () => void;
  row: number;
  col: number;
}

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

export function BoardCell(props: BoardCellProps): JSX.Element {
  const { piece, isSelected, isLegalTarget, isCheckHighlight, onClick, row, col } = props;

  const classNames = ['cell'];
  if (isSelected) classNames.push('selected');
  if (isLegalTarget) classNames.push('legal-target');
  if (isCheckHighlight) classNames.push('in-check');

  let pieceElement: JSX.Element | null = null;
  if (piece !== null) {
    const pieceClassNames = ['piece'];
    if (piece.color === 'red') {
      pieceClassNames.push('piece-red');
    } else {
      pieceClassNames.push('piece-black');
    }

    const charMap = piece.color === 'red' ? RED_PIECE_CHARS : BLACK_PIECE_CHARS;
    const text = charMap[piece.type] ?? '';

    pieceElement = (
      <span
        data-testid={`piece-${row}-${col}`}
        className={pieceClassNames.join(' ')}
      >
        {text}
      </span>
    );
  }

  return (
    <div
      data-testid={`cell-${row}-${col}`}
      className={classNames.join(' ')}
      onClick={onClick}
    >
      {pieceElement}
    </div>
  );
}