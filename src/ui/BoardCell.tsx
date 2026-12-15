// bloom-deps: react@^18

import React from 'react';
import { Piece } from '../types';
import { pieceToSymbol } from './pieceToSymbol';

export interface BoardCellProps {
  piece: Piece | null;
  row: number;
  col: number;
  isSelected: boolean;
  isLegalMove: boolean;
  isCheck: boolean;
  onClick: () => void;
}

export function BoardCell(props: BoardCellProps): JSX.Element {
  const { piece, row, col, isSelected, isLegalMove, isCheck, onClick } = props;

  const classNames: string[] = ['cell'];

  if (isSelected) {
    classNames.push('selected');
  }

  if (isLegalMove) {
    classNames.push('legal-move');
  }

  if (isCheck) {
    classNames.push('in-check');
  }

  if (piece !== null) {
    if (piece.color === 'red') {
      classNames.push('piece-red');
    } else {
      classNames.push('piece-black');
    }
  }

  return React.createElement(
    'div',
    {
      'data-testid': 'cell-' + row + '-' + col,
      className: classNames.join(' '),
      onClick: onClick
    },
    pieceToSymbol(piece)
  );
}

export default BoardCell;